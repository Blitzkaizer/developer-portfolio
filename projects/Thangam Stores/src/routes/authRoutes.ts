import { generateToken } from '../services/authService';

/**
 * Endpoint: POST /api/auth/login
 * Simulates user verification and returns a signed JWT containing profile details.
 */
export const handleLogin = async (req: any, res: any): Promise<void> => {
  const { name, phone } = req.body;

  // Input Validation
  if (!name || typeof name !== 'string' || name.trim() === '') {
    res.status(400).json({ success: false, error: "Validation Error: 'name' is required." });
    return;
  }

  // Clean and check 10-digit phone number format
  const cleanedPhone = phone ? phone.replace(/\D/g, '') : '';
  if (cleanedPhone.length !== 10) {
    res.status(400).json({ 
      success: false, 
      error: "Validation Error: 'phone' must be a valid 10-digit mobile number." 
    });
    return;
  }

  try {
    // Under production, we would perform database check/upsert and OTP verification.
    // Here we generate an authenticated customer record.
    const userProfile = {
      id: '123', // Static developer user ID
      name: name.trim(),
      phone: `+91${cleanedPhone}`
    };

    // Sign the JWT token
    const token = generateToken(userProfile);

    console.log(`[Auth API] Logged in user: ${userProfile.name} (${userProfile.phone}). Generated JWT.`);

    res.status(200).json({
      success: true,
      token: token,
      user: {
        id: userProfile.id,
        name: userProfile.name,
        phone: userProfile.phone,
        address: '14, Luz Church Road, Mylapore, Chennai'
      }
    });
  } catch (err: any) {
    console.error('[Auth API] Login failed:', err.message);
    res.status(500).json({ success: false, error: 'Internal Server Error during user authentication.' });
  }
};

/**
 * Route Registration Helper
 */
export const registerAuthRoutes = (expressApp: any): void => {
  expressApp.post('/api/auth/login', handleLogin);
};
