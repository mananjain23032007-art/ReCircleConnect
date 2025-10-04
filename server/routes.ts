import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, insertListingSchema, insertMessageSchema, insertTransactionSchema } from "@shared/schema";
import { z } from "zod";

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  let currentUserId: string | null = "demo-user-1";
  
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: AuthenticatedWebSocket) => {
    console.log('WebSocket client connected');

    ws.on('message', (data) => {
      try {
        const message = JSON.parse(data.toString());
        if (message.type === 'auth' && message.userId) {
          ws.userId = message.userId;
          console.log('WebSocket authenticated for user:', message.userId);
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });

    ws.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  function sendMessageToUsers(userIds: string[], message: any) {
    wss.clients.forEach((client: AuthenticatedWebSocket) => {
      if (client.readyState === WebSocket.OPEN && 
          client.userId && 
          userIds.includes(client.userId)) {
        client.send(JSON.stringify(message));
      }
    });
  }

  app.post("/api/auth/register", async (req, res) => {
    try {
      const data = insertUserSchema.parse(req.body);
      
      const existingUser = await storage.getUserByUsername(data.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const user = await storage.createUser(data);
      currentUserId = user.id;
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = req.body;
      
      const user = await storage.getUserByUsername(username);
      if (!user || user.password !== password) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      currentUserId = user.id;
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/user/me", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const user = await storage.getUser(currentUserId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/user/me", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const updates = req.body;
      const user = await storage.updateUser(currentUserId, updates);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/listings", async (req, res) => {
    try {
      const listings = await storage.getListings();
      res.json(listings);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/listings/my", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const listings = await storage.getListingsByUser(currentUserId);
      res.json(listings);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/listings/:id", async (req, res) => {
    try {
      const listing = await storage.getListing(req.params.id);
      
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      res.json(listing);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/listings", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const data = insertListingSchema.parse({
        ...req.body,
        userId: currentUserId,
      });

      const listing = await storage.createListing(data);
      
      const listings = await storage.getListings();
      for (const otherListing of listings) {
        if (otherListing.id !== listing.id && otherListing.userId !== currentUserId) {
          if (otherListing.wasteType === listing.wasteType) {
            const matchScore = 70 + Math.floor(Math.random() * 30);
            await storage.createMatch({
              listingId: listing.id,
              userId: otherListing.userId,
              matchScore,
              status: "pending",
            });
          }
        }
      }

      res.json(listing);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/listings/:id", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const listing = await storage.getListing(req.params.id);
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      if (listing.userId !== currentUserId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      const updatedListing = await storage.updateListing(req.params.id, req.body);
      res.json(updatedListing);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.delete("/api/listings/:id", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const listing = await storage.getListing(req.params.id);
      if (!listing) {
        return res.status(404).json({ message: "Listing not found" });
      }

      if (listing.userId !== currentUserId) {
        return res.status(403).json({ message: "Unauthorized" });
      }

      await storage.deleteListing(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/matches", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const matches = await storage.getMatchesByUser(currentUserId);
      res.json(matches);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/matches/detailed", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const matches = await storage.getMatchesByUser(currentUserId);
      
      const detailedMatches = await Promise.all(
        matches.map(async (match) => {
          const listing = await storage.getListing(match.listingId);
          const user = await storage.getUser(match.userId);
          return { ...match, listing, user };
        })
      );

      res.json(detailedMatches);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/matches", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const match = await storage.createMatch({
        ...req.body,
        userId: currentUserId,
      });

      res.json(match);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/matches/:id", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const match = await storage.updateMatch(req.params.id, req.body);
      res.json(match);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/messages", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const messages = await storage.getMessagesByUser(currentUserId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/messages/all", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const messages = await storage.getMessagesByUser(currentUserId);
      
      const detailedMessages = await Promise.all(
        messages.map(async (message) => {
          const sender = await storage.getUser(message.senderId);
          const receiver = await storage.getUser(message.receiverId);
          return { ...message, sender, receiver };
        })
      );

      res.json(detailedMessages);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/messages", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const data = insertMessageSchema.parse({
        ...req.body,
        senderId: currentUserId,
      });

      const message = await storage.createMessage(data);
      
      const sender = await storage.getUser(message.senderId);
      const receiver = await storage.getUser(message.receiverId);
      
      sendMessageToUsers([message.senderId, message.receiverId], {
        type: 'new_message',
        message: { ...message, sender, receiver }
      });
      
      res.json(message);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.patch("/api/messages/:id/read", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const success = await storage.markMessageAsRead(req.params.id);
      res.json({ success });
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get("/api/transactions", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const transactions = await storage.getTransactionsByUser(currentUserId);
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post("/api/transactions", async (req, res) => {
    try {
      if (!currentUserId) {
        return res.status(401).json({ message: "Not authenticated" });
      }

      const data = insertTransactionSchema.parse(req.body);
      const transaction = await storage.createTransaction(data);
      
      res.json(transaction);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
