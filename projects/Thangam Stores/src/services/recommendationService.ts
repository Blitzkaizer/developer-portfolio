// Smart Cart Recommendation Service Layer

export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
}

export interface TransactionItem {
  id: string;
  transactionId: string;
  productId: string;
  quantity: number;
  unitPrice: number;
}

export interface Transaction {
  id: string;
  userId: string;
  totalAmount: number;
  purchaseDate: Date;
}

export interface RecommendationResult {
  productId: string;
  productName: string;
  score: number; // Sum of purchase frequency or quantities across both months
}

// Dependency Injection Interface to satisfy SOLID principles
export interface IDatabaseConnector {
  getUserTransactionsInDateRange(userId: string, startDate: Date, endDate: Date): Promise<Transaction[]>;
  getTransactionItems(transactionIds: string[]): Promise<TransactionItem[]>;
  getProductsByIds(productIds: string[]): Promise<Product[]>;
  getPopularProducts(limit: number): Promise<Product[]>;
}

export class RecommendationService {
  private db: IDatabaseConnector;

  constructor(dbConnector: IDatabaseConnector) {
    if (!dbConnector) {
      throw new Error("Database connector is required to initialize RecommendationService.");
    }
    this.db = dbConnector;
  }

  /**
   * Fetches proactive suggestions for essentials that have been ordered in the last 2 consecutive billing cycles (months).
   * Implements robust error handling and fallback defaults for users with insufficient purchase history.
   *
   * @param userId The ID of the customer
   * @param currentBillingMonth The current Date context (Month 3)
   * @returns List of recommended products with frequency score
   */
  public async getCrossMonthSuggestions(
    userId: string,
    currentBillingMonth: Date = new Date()
  ): Promise<RecommendationResult[]> {
    if (!userId || userId.trim() === "") {
      throw new Error("Invalid request: user_id is required.");
    }

    try {
      // Define consecutive billing cycles: Previous 2 months
      // Month 2 (immediate previous month): [current - 1 month, current)
      // Month 1 (two months ago): [current - 2 months, current - 1 month)
      const month2Start = new Date(currentBillingMonth);
      month2Start.setMonth(month2Start.getMonth() - 1);
      
      const month1Start = new Date(currentBillingMonth);
      month1Start.setMonth(month1Start.getMonth() - 2);

      // Fetch transactions for Month 1 and Month 2
      const [transactionsMonth1, transactionsMonth2] = await Promise.all([
        this.db.getUserTransactionsInDateRange(userId, month1Start, month2Start),
        this.db.getUserTransactionsInDateRange(userId, month2Start, currentBillingMonth)
      ]);

      // Check if user has transactions in both months
      if (transactionsMonth1.length === 0 || transactionsMonth2.length === 0) {
        // Fallback for new or low-history users: suggest overall popular store essentials
        return this.getFallbackPopularSuggestions();
      }

      // Get transaction items for Month 1
      const txIds1 = transactionsMonth1.map(t => t.id);
      const itemsMonth1 = await this.db.getTransactionItems(txIds1);

      // Get transaction items for Month 2
      const txIds2 = transactionsMonth2.map(t => t.id);
      const itemsMonth2 = await this.db.getTransactionItems(txIds2);

      // Extract unique product sets and track their quantities/frequencies
      const m1ProductQuantities: Map<string, number> = new Map();
      itemsMonth1.forEach(item => {
        const currentQty = m1ProductQuantities.get(item.productId) || 0;
        m1ProductQuantities.set(item.productId, currentQty + item.quantity);
      });

      const m2ProductQuantities: Map<string, number> = new Map();
      itemsMonth2.forEach(item => {
        const currentQty = m2ProductQuantities.get(item.productId) || 0;
        m2ProductQuantities.set(item.productId, currentQty + item.quantity);
      });

      // Find overlapping products that appear in BOTH Month 1 and Month 2
      const overlappingProductIds = Array.from(m1ProductQuantities.keys()).filter(productId =>
        m2ProductQuantities.has(productId)
      );

      if (overlappingProductIds.length === 0) {
        // Fallback: If no overlapping recurring items, return popular catalog essentials
        return this.getFallbackPopularSuggestions();
      }

      // Fetch product names/details for overlapping products
      const products = await this.db.getProductsByIds(overlappingProductIds);
      const productMap = new Map(products.map(p => [p.id, p]));

      // Score overlapping products (sum of quantities/frequencies in Month 1 + Month 2)
      const recommendations: RecommendationResult[] = overlappingProductIds
        .map(productId => {
          const m1Qty = m1ProductQuantities.get(productId) || 0;
          const m2Qty = m2ProductQuantities.get(productId) || 0;
          const product = productMap.get(productId);
          
          return {
            productId,
            productName: product ? product.name : "Unknown Product",
            score: m1Qty + m2Qty
          };
        })
        // Sort descending by score
        .sort((a, b) => b.score - a.score);

      return recommendations;

    } catch (error) {
      console.error(`RecommendationService Error for user ${userId}:`, error);
      // Fail-safe: return popular defaults in case of db errors
      return this.getFallbackPopularSuggestions();
    }
  }

  /**
   * Safe fallback method returning default store essentials
   */
  private async getFallbackPopularSuggestions(): Promise<RecommendationResult[]> {
    try {
      const popularProducts = await this.db.getPopularProducts(5);
      return popularProducts.map(p => ({
        productId: p.id,
        productName: p.name,
        score: 1 // Default baseline score
      }));
    } catch {
      // Complete fail-safe: return empty array if everything fails
      return [];
    }
  }
}

// In-Memory Database Connector for Scenarios & Development Testing
export class MockDatabaseConnector implements IDatabaseConnector {
  private users: Map<string, string> = new Map();
  private products: Map<string, Product> = new Map();
  private transactions: Transaction[] = [];
  private transactionItems: TransactionItem[] = [];

  constructor() {
    this.seedMockData();
  }

  private seedMockData() {
    // Seed Users
    this.users.set("123", "Regular Customer");
    this.users.set("456", "New Customer"); // Will trigger fallback due to no history

    // Seed Products
    const productsList: Product[] = [
      { id: "p-biscuit", name: "Britannia Bourbon Chocolate Cream Biscuits (₹10)", price: 10, category: "Bakery & Biscuits" },
      { id: "p-oil", name: "Fortune Kachi Ghani Mustard Oil 1L", price: 175, category: "Masala, Oil & More" },
      { id: "p-rice", name: "India Gate Super Basmati Rice 1kg", price: 120, category: "Atta, Rice & Dal" },
      { id: "p-bread", name: "English Oven Whole Wheat Bread", price: 40, category: "Bread, Eggs & Paneer" },
      { id: "p-lays", name: "Lay's Magic Masala Potato Chips 90g", price: 20, category: "Snacks & Munchies" },
      { id: "p-maggi", name: "Maggi 2-Minute Masala Noodles", price: 14, category: "Breakfast & Instant Food" }
    ];
    productsList.forEach(p => this.products.set(p.id, p));

    // Seed Scenario Purchases for user 123
    // Month 1 dates: ~45 days ago (relative to current date)
    const dateMonth1 = new Date();
    dateMonth1.setDate(dateMonth1.getDate() - 45);

    // Month 2 dates: ~15 days ago (relative to current date)
    const dateMonth2 = new Date();
    dateMonth2.setDate(dateMonth2.getDate() - 15);

    // Month 1 Transaction: user 123 purchases [Biscuit, Oil, Rice]
    this.transactions.push({
      id: "tx-m1-1",
      userId: "123",
      totalAmount: 305,
      purchaseDate: dateMonth1
    });
    this.transactionItems.push(
      { id: "item-1", transactionId: "tx-m1-1", productId: "p-biscuit", quantity: 1, unitPrice: 10 },
      { id: "item-2", transactionId: "tx-m1-1", productId: "p-oil", quantity: 1, unitPrice: 175 },
      { id: "item-3", transactionId: "tx-m1-1", productId: "p-rice", quantity: 1, unitPrice: 120 }
    );

    // Month 2 Transaction: user 123 purchases [Oil, Biscuit, Bread]
    this.transactions.push({
      id: "tx-m2-1",
      userId: "123",
      totalAmount: 225,
      purchaseDate: dateMonth2
    });
    this.transactionItems.push(
      { id: "item-4", transactionId: "tx-m2-1", productId: "p-oil", quantity: 1, unitPrice: 175 },
      { id: "item-5", transactionId: "tx-m2-1", productId: "p-biscuit", quantity: 1, unitPrice: 10 },
      { id: "item-6", transactionId: "tx-m2-1", productId: "p-bread", quantity: 1, unitPrice: 40 }
    );
  }

  public async getUserTransactionsInDateRange(userId: string, startDate: Date, endDate: Date): Promise<Transaction[]> {
    return this.transactions.filter(t => 
      t.userId === userId && 
      t.purchaseDate >= startDate && 
      t.purchaseDate < endDate
    );
  }

  public async getTransactionItems(transactionIds: string[]): Promise<TransactionItem[]> {
    const txSet = new Set(transactionIds);
    return this.transactionItems.filter(item => txSet.has(item.transactionId));
  }

  public async getProductsByIds(productIds: string[]): Promise<Product[]> {
    const result: Product[] = [];
    productIds.forEach(id => {
      const p = this.products.get(id);
      if (p) result.push(p);
    });
    return result;
  }

  public async getPopularProducts(limit: number): Promise<Product[]> {
    // Return baseline popular products (Lays, Maggi, Bourbon)
    const list = [
      this.products.get("p-biscuit")!,
      this.products.get("p-lays")!,
      this.products.get("p-maggi")!
    ];
    return list.slice(0, limit);
  }
}
