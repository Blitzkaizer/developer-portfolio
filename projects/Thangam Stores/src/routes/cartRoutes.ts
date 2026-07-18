// API Routes for Cart Suggestions Microservice
import { RecommendationService, MockDatabaseConnector } from '../services/recommendationService';

// Initialize recommendation service with Mock Database Connector
// In production, this would inject a PostgreSQL/MySQL database connector.
const dbConnector = new MockDatabaseConnector();
const recommendationService = new RecommendationService(dbConnector);

/**
 * Minimal interfaces representing Express Request/Response objects.
 * This guarantees compilation success under `tsc` even if the express typings are not installed,
 * while remaining fully compatible with any Express application.
 */
export interface SuggestionsRequest {
  query: {
    user_id?: string;
  };
}

export interface SuggestionsResponse {
  status(statusCode: number): SuggestionsResponse;
  json(body: any): void;
}

/**
 * Controller handler for GET /api/v1/cart/suggestions
 * Triggers when a user navigates to or opens their shopping cart page.
 *
 * Query Parameter:
 * - user_id (string, required): The ID of the customer.
 */
export const getCartSuggestionsHandler = async (
  req: SuggestionsRequest,
  res: SuggestionsResponse
): Promise<void> => {
  const { user_id } = req.query;

  // 1. Validation of required parameters
  if (!user_id || typeof user_id !== 'string' || user_id.trim() === '') {
    res.status(400).json({
      success: false,
      error: "Bad Request: 'user_id' query parameter is required and must be a non-empty string."
    });
    return;
  }

  try {
    // 2. Fetch proactive cross-month suggestions (for Month 3+)
    // Uses current date context by default
    const suggestions = await recommendationService.getCrossMonthSuggestions(user_id);

    // 3. Return results
    res.status(200).json({
      success: true,
      user_id: user_id,
      suggestions: suggestions
    });
  } catch (error: any) {
    console.error(`API Route Error for user_id ${user_id}:`, error);
    
    // Internal Server Error handling with safe fallback response structure
    res.status(500).json({
      success: false,
      error: "Internal Server Error: Failed to generate cart recommendations.",
      suggestions: []
    });
  }
};

/**
 * Express Route Registration helper.
 * If express is installed in the target environment, call this function:
 * 
 * import express from 'express';
 * import { registerCartRoutes } from './src/routes/cartRoutes';
 * const app = express();
 * registerCartRoutes(app);
 */
export const registerCartRoutes = (expressApp: any): void => {
  expressApp.get('/api/v1/cart/suggestions', getCartSuggestionsHandler as any);
};
