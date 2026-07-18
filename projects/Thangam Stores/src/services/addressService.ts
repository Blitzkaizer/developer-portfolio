export interface Address {
  id: string;
  userId: string;
  addressType: 'Home' | 'Work' | 'Other';
  latitude: number;
  longitude: number;
  rawAddressText: string;
  landmark?: string;
  city: string;
  state: string;
  pincode: string;
  createdAt?: Date;
}

export class AddressService {
  private static savedAddresses: Address[] = [
    // Pre-populate some addresses for user '123'
    {
      id: 'addr-1',
      userId: '123',
      addressType: 'Home',
      latitude: 13.0418,
      longitude: 80.2677,
      rawAddressText: '14, Luz Church Road, Mylapore, Chennai, Tamil Nadu',
      landmark: 'Near Luz Corner',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600004',
      createdAt: new Date()
    },
    {
      id: 'addr-2',
      userId: '123',
      addressType: 'Work',
      latitude: 13.0064,
      longitude: 80.2206,
      rawAddressText: 'IIT Madras Research Park, Kanagam Road, Taramani, Chennai, Tamil Nadu',
      landmark: 'Behind Tidel Park',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600113',
      createdAt: new Date()
    }
  ];

  /**
   * Performs reverse geocoding. Connects to Google Maps API if credentials exist,
   * otherwise maps to a realistic Chennai mock address based on coordinates.
   */
  public async reverseGeocode(latitude: number, longitude: number): Promise<Omit<Address, 'id' | 'userId' | 'addressType'>> {
    const apiKey = process.env.GOOGLE_MAPS_API_KEY;

    if (apiKey && apiKey !== 'YOUR_GOOGLE_MAPS_API_KEY') {
      try {
        console.log(`[AddressService] Querying Google Maps Geocoding API for coordinates: ${latitude}, ${longitude}`);
        const response = await fetch(
          `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`
        );
        const data = await response.json();

        if (data.status === 'OK' && data.results && data.results.length > 0) {
          const result = data.results[0];
          const components = result.address_components;

          let street = '';
          let sublocality = '';
          let city = '';
          let state = '';
          let pincode = '';

          for (const component of components) {
            const types = component.types;
            if (types.includes('street_number')) street = component.long_name + ' ';
            if (types.includes('route')) street += component.long_name;
            if (types.includes('sublocality_level_1') || types.includes('sublocality')) {
              sublocality = component.long_name;
            }
            if (types.includes('locality')) city = component.long_name;
            if (types.includes('administrative_area_level_1')) state = component.long_name;
            if (types.includes('postal_code')) pincode = component.long_name;
          }

          return {
            latitude,
            longitude,
            rawAddressText: result.formatted_address || `${street}, ${sublocality}, ${city}`,
            landmark: sublocality || undefined,
            city: city || 'Chennai',
            state: state || 'Tamil Nadu',
            pincode: pincode || '600001'
          };
        } else {
          console.warn(`[AddressService] Google Maps API returned status: ${data.status}. Falling back to mock geocoder.`);
        }
      } catch (err: any) {
        console.error('[AddressService] Google Maps API request failed:', err.message);
      }
    }

    // --- Dynamic Public Geocoder Fallback (Nominatim) ---
    console.log(`[AddressService] [NOMINATIM GEOCODER] Resolving coordinates: ${latitude}, ${longitude}`);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`,
        {
          headers: {
            'User-Agent': 'ThangamStoresApp/1.0.0'
          }
        }
      );
      if (response.ok) {
        const data = await response.json();
        
        // Helper to strip administrative divisions and corporate division noise
        const cleanAddressText = (address: string): string => {
          let cleaned = address;
          cleaned = cleaned.replace(/CMWSSB\s+Division\s+\d+/gi, '');
          cleaned = cleaned.replace(/Division\s+\d+/gi, '');
          cleaned = cleaned.replace(/Ward\s+\d+/gi, '');
          cleaned = cleaned.replace(/Zone\s+\d+/gi, '');
          cleaned = cleaned.replace(/Chennai\s+Corporation/gi, '');
          cleaned = cleaned.replace(/,\s*,/g, ',');
          cleaned = cleaned.replace(/^\s*,\s*/g, '');
          cleaned = cleaned.replace(/\s*,\s*$/g, '');
          cleaned = cleaned.replace(/\s+/g, ' ');
          cleaned = cleaned.replace(/\s+,\s+/g, ', ');
          cleaned = cleaned.replace(/,+/g, ',');
          cleaned = cleaned.trim().replace(/^,/, '').replace(/,$/, '').trim();
          return cleaned.length > 5 ? cleaned : address;
        };

        const rawAddressText = cleanAddressText(data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        const addressObj = data.address || {};
        
        const pincode = addressObj.postcode || '600004';
        const city = addressObj.city || addressObj.town || addressObj.village || 'Chennai';
        const state = addressObj.state || 'Tamil Nadu';
        const landmark = addressObj.suburb || addressObj.neighbourhood || addressObj.amenity || undefined;

        return {
          latitude,
          longitude,
          rawAddressText,
          landmark,
          city,
          state,
          pincode
        };
      }
    } catch (err: any) {
      console.warn('[AddressService] Nominatim geocoder failed:', err.message);
    }

    // --- Static Backup Fallback for central Chennai Mylapore area ---
    const latDiff = Math.abs(latitude - 13.0418);
    const lngDiff = Math.abs(longitude - 80.2677);

    if (latDiff < 0.05 && lngDiff < 0.05) {
      return {
        latitude,
        longitude,
        rawAddressText: '14, Luz Church Road, Mylapore, Chennai, Tamil Nadu',
        landmark: 'Near Kapaleeshwarar Temple',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600004'
      };
    }

    // Adyar / South Chennai Mock
    const adyarLatDiff = Math.abs(latitude - 13.0064);
    const adyarLngDiff = Math.abs(longitude - 80.2206);
    if (adyarLatDiff < 0.05 && adyarLngDiff < 0.05) {
      return {
        latitude,
        longitude,
        rawAddressText: 'IIT Madras Campus, Sardar Patel Road, Adyar, Chennai, Tamil Nadu',
        landmark: 'Gajendra Circle',
        city: 'Chennai',
        state: 'Tamil Nadu',
        pincode: '600036'
      };
    }

    // Default Fallback Geocode
    return {
      latitude,
      longitude,
      rawAddressText: `Flat 101, block B, OMR Highway, Sholinganallur, Chennai, Tamil Nadu`,
      landmark: 'Near Elcot SEZ',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600119'
    };
  }

  /**
   * Save a newly confirmed hyper-local address.
   * Prints the PostGIS SQL statement that would be executed in production.
   */
  public async addAddress(
    userId: string,
    addressData: Omit<Address, 'id' | 'userId' | 'createdAt'>
  ): Promise<Address> {
    const newAddress: Address = {
      id: `addr-${Math.random().toString(36).substring(7)}`,
      userId,
      ...addressData,
      createdAt: new Date()
    };

    AddressService.savedAddresses.push(newAddress);

    // SQL/PostGIS schema execution query log
    console.log(`[SQL EXECUTION] Saved address to DB user_addresses table:`);
    console.log(`
      INSERT INTO user_addresses (
        user_id, address_type, coordinates, latitude, longitude, 
        raw_address_text, landmark, city, state, pincode
      ) VALUES (
        '${userId}', 
        '${newAddress.addressType}', 
        ST_GeomFromText('POINT(${newAddress.longitude} ${newAddress.latitude})', 4326), 
        ${newAddress.latitude}, 
        ${newAddress.longitude}, 
        '${newAddress.rawAddressText.replace(/'/g, "''")}', 
        ${newAddress.landmark ? `'${newAddress.landmark.replace(/'/g, "''")}'` : 'NULL'}, 
        '${newAddress.city}', 
        '${newAddress.state}', 
        '${newAddress.pincode}'
      );
    `);

    return newAddress;
  }

  /**
   * List all saved addresses for a specific customer.
   */
  public async listAddresses(userId: string): Promise<Address[]> {
    return AddressService.savedAddresses.filter(addr => addr.userId === userId);
  }
}
export const addressService = new AddressService();
