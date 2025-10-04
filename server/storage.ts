import { 
  type User, type InsertUser,
  type Listing, type InsertListing,
  type Match, type InsertMatch,
  type Message, type InsertMessage,
  type Transaction, type InsertTransaction
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  getListings(): Promise<Listing[]>;
  getListingsByUser(userId: string): Promise<Listing[]>;
  getListing(id: string): Promise<Listing | undefined>;
  createListing(listing: InsertListing): Promise<Listing>;
  updateListing(id: string, updates: Partial<Listing>): Promise<Listing | undefined>;
  deleteListing(id: string): Promise<boolean>;
  
  getMatches(): Promise<Match[]>;
  getMatchesByUser(userId: string): Promise<Match[]>;
  getMatchesByListing(listingId: string): Promise<Match[]>;
  createMatch(match: InsertMatch): Promise<Match>;
  updateMatch(id: string, updates: Partial<Match>): Promise<Match | undefined>;
  
  getMessages(): Promise<Message[]>;
  getMessagesByUser(userId: string): Promise<Message[]>;
  getConversation(userId1: string, userId2: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(id: string): Promise<boolean>;
  
  getTransactions(): Promise<Transaction[]>;
  getTransactionsByUser(userId: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private listings: Map<string, Listing>;
  private matches: Map<string, Match>;
  private messages: Map<string, Message>;
  private transactions: Map<string, Transaction>;

  constructor() {
    this.users = new Map();
    this.listings = new Map();
    this.matches = new Map();
    this.messages = new Map();
    this.transactions = new Map();

    this.seedData();
  }

  private seedData() {
    const demoUser: User = {
      id: "demo-user-1",
      username: "demo",
      password: "demo123",
      businessName: "EcoTech Industries",
      businessCategory: "Manufacturing",
      location: "San Francisco, CA",
      greenPoints: 245,
      wasteProcessed: 1250,
      createdAt: new Date("2024-01-15"),
    };
    this.users.set(demoUser.id, demoUser);

    const demoListings: Listing[] = [
      {
        id: "listing-1",
        userId: demoUser.id,
        title: "Industrial Plastic Waste",
        description: "High-quality HDPE plastic waste from manufacturing process. Clean and sorted.",
        wasteType: "Plastic",
        quantity: 500,
        quantityUnit: "kg",
        frequency: "Monthly",
        location: "San Francisco, CA",
        status: "available",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "listing-2",
        userId: demoUser.id,
        title: "Scrap Metal Collection",
        description: "Mixed metal scraps including aluminum and steel. Suitable for recycling.",
        wasteType: "Metal",
        quantity: 300,
        quantityUnit: "kg",
        frequency: "Weekly",
        location: "San Francisco, CA",
        status: "available",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "listing-3",
        userId: "other-user",
        title: "Office Paper Waste",
        description: "Clean office paper suitable for recycling. Collected weekly from our offices.",
        wasteType: "Paper",
        quantity: 150,
        quantityUnit: "kg",
        frequency: "Weekly",
        location: "San Jose, CA",
        status: "available",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    demoListings.forEach(listing => this.listings.set(listing.id, listing));
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      greenPoints: 0,
      wasteProcessed: 0,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  async getListings(): Promise<Listing[]> {
    return Array.from(this.listings.values());
  }

  async getListingsByUser(userId: string): Promise<Listing[]> {
    return Array.from(this.listings.values()).filter(l => l.userId === userId);
  }

  async getListing(id: string): Promise<Listing | undefined> {
    return this.listings.get(id);
  }

  async createListing(insertListing: InsertListing): Promise<Listing> {
    const id = randomUUID();
    const listing: Listing = {
      ...insertListing,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.listings.set(id, listing);
    return listing;
  }

  async updateListing(id: string, updates: Partial<Listing>): Promise<Listing | undefined> {
    const listing = this.listings.get(id);
    if (!listing) return undefined;
    
    const updatedListing = { ...listing, ...updates, updatedAt: new Date() };
    this.listings.set(id, updatedListing);
    return updatedListing;
  }

  async deleteListing(id: string): Promise<boolean> {
    return this.listings.delete(id);
  }

  async getMatches(): Promise<Match[]> {
    return Array.from(this.matches.values());
  }

  async getMatchesByUser(userId: string): Promise<Match[]> {
    return Array.from(this.matches.values()).filter(m => m.userId === userId);
  }

  async getMatchesByListing(listingId: string): Promise<Match[]> {
    return Array.from(this.matches.values()).filter(m => m.listingId === listingId);
  }

  async createMatch(insertMatch: InsertMatch): Promise<Match> {
    const id = randomUUID();
    const match: Match = {
      ...insertMatch,
      id,
      createdAt: new Date(),
    };
    this.matches.set(id, match);
    return match;
  }

  async updateMatch(id: string, updates: Partial<Match>): Promise<Match | undefined> {
    const match = this.matches.get(id);
    if (!match) return undefined;
    
    const updatedMatch = { ...match, ...updates };
    this.matches.set(id, updatedMatch);
    return updatedMatch;
  }

  async getMessages(): Promise<Message[]> {
    return Array.from(this.messages.values());
  }

  async getMessagesByUser(userId: string): Promise<Message[]> {
    return Array.from(this.messages.values()).filter(
      m => m.senderId === userId || m.receiverId === userId
    );
  }

  async getConversation(userId1: string, userId2: string): Promise<Message[]> {
    return Array.from(this.messages.values()).filter(
      m => (m.senderId === userId1 && m.receiverId === userId2) ||
           (m.senderId === userId2 && m.receiverId === userId1)
    );
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...insertMessage,
      id,
      read: false,
      createdAt: new Date(),
    };
    this.messages.set(id, message);
    return message;
  }

  async markMessageAsRead(id: string): Promise<boolean> {
    const message = this.messages.get(id);
    if (!message) return false;
    
    message.read = true;
    this.messages.set(id, message);
    return true;
  }

  async getTransactions(): Promise<Transaction[]> {
    return Array.from(this.transactions.values());
  }

  async getTransactionsByUser(userId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).filter(
      t => t.sellerId === userId || t.buyerId === userId
    );
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const id = randomUUID();
    const transaction: Transaction = {
      ...insertTransaction,
      id,
      createdAt: new Date(),
    };
    this.transactions.set(id, transaction);

    const seller = await this.getUser(transaction.sellerId);
    if (seller) {
      await this.updateUser(seller.id, {
        greenPoints: seller.greenPoints + transaction.creditsEarned,
        wasteProcessed: seller.wasteProcessed + transaction.quantity,
      });
    }

    return transaction;
  }
}

export const storage = new MemStorage();
