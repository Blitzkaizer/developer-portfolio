import { addressService } from '../services/addressService';
import { authenticateToken } from '../services/authService';

/**
 * Route: POST /api/address/geocoder
 * Reverse geocodes GPS coordinates to structured addresses.
 */
export const handleReverseGeocode = async (req: any, res: any): Promise<void> => {
  const { latitude, longitude } = req.body;

  if (latitude === undefined || longitude === undefined) {
    res.status(400).json({ 
      success: false, 
      error: "Validation Error: Both 'latitude' and 'longitude' coordinates are required." 
    });
    return;
  }

  const latNum = parseFloat(latitude);
  const lngNum = parseFloat(longitude);

  if (isNaN(latNum) || isNaN(lngNum)) {
    res.status(400).json({ 
      success: false, 
      error: "Validation Error: Coordinates must be valid numeric values." 
    });
    return;
  }

  try {
    const addressDetails = await addressService.reverseGeocode(latNum, lngNum);
    res.status(200).json({
      success: true,
      data: addressDetails
    });
  } catch (err: any) {
    console.error('[Address API] Reverse geocoding failed:', err.message);
    res.status(500).json({ success: false, error: 'Failed to reverse geocode coordinate values.' });
  }
};

/**
 * Route: POST /api/address/add
 * Saves a verified geospatial address for the logged-in customer profile.
 */
export const handleAddAddress = async (req: any, res: any): Promise<void> => {
  const { addressType, latitude, longitude, rawAddressText, landmark, city, state, pincode } = req.body;
  const userId = req.user.id; // From JWT authentication payload

  if (!rawAddressText || !city || !state || !pincode || latitude === undefined || longitude === undefined) {
    res.status(400).json({ 
      success: false, 
      error: "Validation Error: Missing required address components (rawAddressText, city, state, pincode, coordinates)." 
    });
    return;
  }

  try {
    const address = await addressService.addAddress(userId, {
      addressType: addressType || 'Home',
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      rawAddressText,
      landmark,
      city,
      state,
      pincode
    });

    res.status(201).json({
      success: true,
      message: 'Address saved successfully.',
      address: address
    });
  } catch (err: any) {
    console.error('[Address API] Failed to add address:', err.message);
    res.status(500).json({ success: false, error: 'Database transaction error while persisting address.' });
  }
};

/**
 * Route: GET /api/address/list
 * Returns all saved hyper-local addresses for the logged-in user.
 */
export const handleListAddresses = async (req: any, res: any): Promise<void> => {
  const userId = req.user.id; // From JWT authentication payload

  try {
    const addresses = await addressService.listAddresses(userId);
    res.status(200).json({
      success: true,
      addresses: addresses
    });
  } catch (err: any) {
    console.error('[Address API] Failed to list addresses:', err.message);
    res.status(500).json({ success: false, error: 'Database error reading saved addresses.' });
  }
};

/**
 * Route Registration Helper for the main server gateway
 */
export const registerAddressRoutes = (expressApp: any): void => {
  expressApp.post('/api/address/geocoder', handleReverseGeocode);
  expressApp.post('/api/address/add', authenticateToken as any, handleAddAddress);
  expressApp.get('/api/address/list', authenticateToken as any, handleListAddresses);
};
