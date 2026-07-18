// Verification Script for Recommendation Logic
import { RecommendationService, MockDatabaseConnector } from './services/recommendationService';

async function runTest() {
  console.log("=================================================");
  console.log("Verifying Smart Cart Recommendation Microservice");
  console.log("=================================================");

  const dbConnector = new MockDatabaseConnector();
  const service = new RecommendationService(dbConnector);

  // Scenario 1: User 123 (Regular Customer)
  // - Month 1: Purchases [Biscuit, Oil, Rice]
  // - Month 2: Purchases [Oil, Biscuit, Bread]
  // - Month 3 (Current): Cart suggestions should intersect Month 1 & Month 2 and output [Biscuit, Oil] (or [Oil, Biscuit])
  console.log("\n[Test 1] Querying suggestions for User '123' (Regular Customer)...");
  
  const suggestions123 = await service.getCrossMonthSuggestions("123");
  
  console.log("Suggestions returned:");
  console.log(JSON.stringify(suggestions123, null, 2));

  // Validation
  const suggestedIds = suggestions123.map(s => s.productId);
  const hasOil = suggestedIds.includes("p-oil");
  const hasBiscuit = suggestedIds.includes("p-biscuit");
  const hasRice = suggestedIds.includes("p-rice");
  const hasBread = suggestedIds.includes("p-bread");

  console.log("\nValidation Checklist:");
  console.log(`- Contains 'Fortune Kachi Ghani Mustard Oil 1L' (p-oil) [Should be True]: ${hasOil}`);
  console.log(`- Contains 'Britannia Bourbon Chocolate Cream Biscuits' (p-biscuit) [Should be True]: ${hasBiscuit}`);
  console.log(`- Contains 'India Gate Super Basmati Rice' (p-rice) [Should be False]: ${!hasRice}`);
  console.log(`- Contains 'English Oven Whole Wheat Bread' (p-bread) [Should be False]: ${!hasBread}`);

  if (hasOil && hasBiscuit && !hasRice && !hasBread) {
    console.log("\n✅ Test 1 PASSED: Correctly recommended cross-month recurring essentials and filtered out single-month purchases!");
  } else {
    throw new Error("Test 1 FAILED: Incorrect recommendation filtering.");
  }

  // Scenario 2: User 456 (New Customer)
  // - No purchase history.
  // - Current: Cart suggestions should gracefully fall back to default popular essentials (e.g. Lays, Maggi, Bourbon).
  console.log("\n-------------------------------------------------");
  console.log("[Test 2] Querying suggestions for User '456' (New Customer)...");
  
  const suggestions456 = await service.getCrossMonthSuggestions("456");
  
  console.log("Suggestions returned:");
  console.log(JSON.stringify(suggestions456, null, 2));

  if (suggestions456.length > 0) {
    console.log("\n✅ Test 2 PASSED: Gracefully handled low-history customer with fallback essentials!");
  } else {
    throw new Error("Test 2 FAILED: Failed to provide fallback essentials.");
  }

  console.log("\n=================================================");
  console.log("All recommendation logic tests PASSED successfully!");
  console.log("=================================================");
}

runTest().catch(err => {
  console.error("Test execution encountered an error:", err);
  throw err;
});
