// API Configuration — relative path so it works both locally and in Docker
const API_BASE = '/api/v1';

// ── Session token ──────────────────────────────────────────────────────────────
// Fetched once on page load from the backend. Included in every proxied API call
// so the Mappls key, OSRM endpoint, and Overpass endpoint are never called
// directly from the browser (keys stay server-side).
let SESSION_TOKEN = null;

async function initSession() {
    try {
        const res = await fetch(`${API_BASE}/session/token`);
        if (res.ok) {
            const data = await res.json();
            SESSION_TOKEN = data.token;
        } else {
            console.warn('Session token request failed:', res.status);
        }
    } catch (e) {
        console.warn('Session init failed (backend may be offline):', e);
    }
}

// Guard for navigation links — requires an active session (trip must be planned first)
function openNavLink(url) {
    if (!SESSION_TOKEN) {
        alert('Please plan a trip first before opening navigation.');
        return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
}

// ============= DATA =============

const POPULAR_DESTINATIONS = [
    // ========== MAJOR METRO HUBS (10) ==========
    { city: 'Delhi', description: 'Capital city rides', lat: 28.7041, lon: 77.1025 },
    { city: 'Mumbai', description: 'Coastal highway adventures', lat: 19.0760, lon: 72.8777 },
    { city: 'Bangalore', description: 'Tech hub with 30+ bike trips', lat: 12.9716, lon: 77.5946 },
    { city: 'Chennai', description: 'Marina city coastal routes', lat: 13.0827, lon: 80.2707 },
    { city: 'Kolkata', description: 'City of Joy gateway', lat: 22.5726, lon: 88.3639 },
    { city: 'Pune', description: 'Queen of Deccan', lat: 18.5204, lon: 73.8567 },
    { city: 'Hyderabad', description: 'City of pearls', lat: 17.3850, lon: 78.4867 },
    { city: 'Ahmedabad', description: 'Gujarat gateway', lat: 23.0225, lon: 72.5714 },
    { city: 'Jaipur', description: 'Pink city desert routes', lat: 26.9124, lon: 75.7873 },
    { city: 'Kochi', description: 'Queen of Arabian Sea', lat: 9.9312, lon: 76.2673 },
    
    // ========== NORTH INDIA (30) ==========
    { city: 'Leh', description: 'Ladakh capital', lat: 34.1526, lon: 77.5771 },
    { city: 'Manali', description: 'Gateway to Ladakh', lat: 32.2396, lon: 77.1887 },
    { city: 'Shimla', description: 'Himalayan hill station', lat: 31.7725, lon: 77.1884 },
    { city: 'Srinagar', description: 'Kashmir valley', lat: 34.0837, lon: 74.7973 },
    { city: 'Rishikesh', description: 'Yoga capital', lat: 30.0869, lon: 78.2676 },
    { city: 'Haridwar', description: 'Holy city gateway', lat: 29.9457, lon: 78.1642 },
    { city: 'Chandigarh', description: 'Planned city hub', lat: 30.7333, lon: 76.7794 },
    { city: 'Kanpur', description: 'Industrial city on Ganges', lat: 26.4499, lon: 80.3319 },
    { city: 'Lucknow', description: 'Awadh cuisine capital', lat: 26.8467, lon: 80.9462 },
    { city: 'Varanasi', description: 'Holy ghats', lat: 25.3201, lon: 82.9789 },
    { city: 'Agra', description: 'Taj Mahal city', lat: 27.1767, lon: 78.0081 },
    { city: 'Mathura', description: 'Krishna birth city', lat: 27.4924, lon: 77.6737 },
    { city: 'Udaipur', description: 'Venice of the East', lat: 24.5854, lon: 73.7125 },
    { city: 'Jodhpur', description: 'Blue city desert', lat: 26.2389, lon: 73.0243 },
    { city: 'Jaisalmer', description: 'Golden desert fort', lat: 26.9157, lon: 70.9083 },
    { city: 'Bikaner', description: 'Rajasthan camel city', lat: 28.0229, lon: 71.8297 },
    { city: 'Pushkar', description: 'Sacred pilgrimage hub', lat: 26.4899, lon: 74.5510 },
    { city: 'Ajmer', description: 'Dargah Sharif holy site', lat: 26.0765, lon: 75.6472 },
    { city: 'Indore', description: 'Holkar city hub', lat: 22.7196, lon: 75.8577 },
    { city: 'Ujjain', description: 'Sacred temple city', lat: 23.1815, lon: 75.7733 },
    { city: 'Surat', description: 'Diamond city', lat: 21.1458, lon: 72.8341 },
    { city: 'Vadodara', description: 'Baroda palace city', lat: 22.3072, lon: 73.1812 },
    { city: 'Aligarh', description: 'Muslim university city', lat: 27.8974, lon: 77.8924 },
    { city: 'Ghaziabad', description: 'Delhi gateway', lat: 28.6692, lon: 77.4538 },
    { city: 'Moradabad', description: 'Brass city', lat: 28.8385, lon: 77.7597 },
    { city: 'Bareilly', description: 'Eastern UP hub', lat: 28.3670, lon: 79.4304 },
    { city: 'Saharanpur', description: 'Wood carving city', lat: 29.9675, lon: 77.5503 },
    { city: 'Meerut', description: 'Sports complex', lat: 28.9845, lon: 77.7064 },
    { city: 'Noida', description: 'Delhi NCR tech hub', lat: 28.5921, lon: 77.3971 },
    { city: 'Gurgaon', description: 'Delhi IT city', lat: 28.4595, lon: 77.0266 },
    
    // ========== NORTHEAST INDIA (15) ==========
    { city: 'Gangtok', description: 'Sikkim capital', lat: 27.3389, lon: 88.6065 },
    { city: 'Tawang', description: 'Monastery hub', lat: 27.5860, lon: 91.8596 },
    { city: 'Cherrapunji', description: 'Wettest place', lat: 25.2868, lon: 91.7320 },
    { city: 'Shillong', description: 'Scotland of East', lat: 25.5788, lon: 91.8933 },
    { city: 'Guwahati', description: 'Gateway to NE', lat: 26.1445, lon: 91.7362 },
    { city: 'Darjeeling', description: 'Tea town paradise', lat: 27.0410, lon: 88.2663 },
    { city: 'Kalimpong', description: 'Himalayan outpost', lat: 27.0564, lon: 88.4714 },
    { city: 'Silchar', description: 'Assam southern city', lat: 24.8161, lon: 92.7977 },
    { city: 'Imphal', description: 'Manipur capital', lat: 24.8170, lon: 94.9059 },
    { city: 'Aizawl', description: 'Mizoram capital', lat: 23.7271, lon: 93.3119 },
    { city: 'Agartala', description: 'Tripura capital', lat: 23.8103, lon: 91.2658 },
    { city: 'Itanagar', description: 'Arunachal capital', lat: 28.2180, lon: 93.6053 },
    { city: 'Nagpur', description: 'Orange city hub', lat: 21.1458, lon: 79.0882 },
    { city: 'Jamshedpur', description: 'Steel city', lat: 22.8046, lon: 86.2120 },
    { city: 'Ranchi', description: 'Jharkhand capital', lat: 23.3441, lon: 85.3096 },
    
    // ========== WEST & COAST (20) ==========
    { city: 'Goa', description: 'Coastal beach hub', lat: 15.2993, lon: 73.8243 },
    { city: 'Alleppey', description: 'Backwaters Venice', lat: 9.4981, lon: 76.3388 },
    { city: 'Munnar', description: 'Tea plantations', lat: 10.0889, lon: 77.0595 },
    { city: 'Thekkady', description: 'Spice gardens', lat: 9.8375, lon: 77.0470 },
    { city: 'Kottayam', description: 'Backwater access', lat: 9.5941, lon: 76.5214 },
    { city: 'Trivandum', description: 'Kerala capital', lat: 8.5241, lon: 76.9366 },
    { city: 'Kozhikode', description: 'Spice port city', lat: 11.2588, lon: 75.7804 },
    { city: 'Lonavala', description: 'Monsoon escape', lat: 18.7546, lon: 73.4053 },
    { city: 'Mahabaleshwar', description: 'Western Ghats', lat: 17.9237, lon: 73.6586 },
    { city: 'Panchgani', description: 'Table land plateau', lat: 17.8833, lon: 73.8667 },
    { city: 'Ratnagiri', description: 'Coastal Alphonso', lat: 16.9891, lon: 73.3146 },
    { city: 'Diu', description: 'Fort island', lat: 20.7141, lon: 70.9842 },
    { city: 'Somnath', description: 'Temple coast', lat: 20.8882, lon: 71.8397 },
    { city: 'Dwarka', description: 'Sacred pilgrimage', lat: 22.2396, lon: 68.9678 },
    { city: 'Rann of Kutch', description: 'Salt desert', lat: 23.7345, lon: 71.0465 },
    { city: 'Porbandar', description: 'Gandhi birthplace', lat: 21.6423, lon: 69.6025 },
    { city: 'Bhavnagar', description: 'Black diamond city', lat: 21.6414, lon: 72.1539 },
    { city: 'Anand', description: 'Milk city', lat: 22.5645, lon: 72.9289 },
    { city: 'Visakhapatnam', description: 'Vizag port city', lat: 17.6869, lon: 83.2185 },
    { city: 'Kakinada', description: 'East coast hub', lat: 16.9891, lon: 82.2475 },
    
    // ========== SOUTH INDIA (30) ==========
    { city: 'Coorg', description: 'Coffee country', lat: 12.3375, lon: 75.8069 },
    { city: 'Ooty', description: 'Nilgiri queen', lat: 11.4102, lon: 76.6950 },
    { city: 'Mysore', description: 'Palace city', lat: 12.2958, lon: 76.6394 },
    { city: 'Hampi', description: 'UNESCO ruins', lat: 15.3350, lon: 76.4600 },
    { city: 'Pondicherry', description: 'French colonial', lat: 11.9416, lon: 79.8083 },
    { city: 'Kodaikanal', description: 'Princess hills', lat: 10.2381, lon: 77.4892 },
    { city: 'Gokarna', description: 'Beach temples', lat: 14.5479, lon: 74.3188 },
    { city: 'Chikmagalur', description: 'Coffee land', lat: 13.3161, lon: 75.7720 },
    { city: 'Wayanad', description: 'Cloud abode', lat: 11.6854, lon: 76.1320 },
    { city: 'Hassan', description: 'Coffee hub', lat: 13.2012, lon: 75.9342 },
    { city: 'Tumkur', description: 'Silk city', lat: 13.2183, lon: 75.2410 },
    { city: 'Chitradurga', description: 'Fort city', lat: 14.2292, lon: 75.5295 },
    { city: 'Hubballi', description: 'Hubli hub', lat: 15.3647, lon: 75.1240 },
    { city: 'Belgaum', description: 'Ancient city', lat: 15.8604, lon: 75.6245 },
    { city: 'Coonoor', description: 'Nilgiri stop', lat: 11.3576, lon: 76.7923 },
    { city: 'Nandi Hills', description: 'Sunrise point', lat: 13.3500, lon: 78.4650 },
    { city: 'Dandeli', description: 'Adventure town', lat: 15.2545, lon: 74.5822 },
    { city: 'Gandikota', description: 'Canyon fort', lat: 14.8833, lon: 78.1500 },
    { city: 'Salem', description: 'Textile city', lat: 11.6643, lon: 78.1460 },
    { city: 'Kanyakumari', description: 'Land end', lat: 8.0883, lon: 77.5385 },
    { city: 'Madurai', description: 'Temple city', lat: 9.9252, lon: 78.1198 },
    { city: 'Coimbatore', description: 'Textile hub', lat: 11.0066, lon: 76.9969 },
    { city: 'Tiruvannamalai', description: 'Arunachaleswara temple', lat: 12.2202, lon: 79.0734 },
    { city: 'Hosur', description: 'Industrial hub', lat: 12.7408, lon: 77.8299 },
    { city: 'Krishnagiri', description: 'Fruit city', lat: 12.5174, lon: 78.6889 },
    { city: 'Chengalpattu', description: 'Fort town', lat: 12.6686, lon: 80.2149 },
    { city: 'Mahabalipuram', description: 'Shore temple', lat: 12.5667, lon: 80.1925 },
    { city: 'Tirupati', description: 'Venkateshwara temple', lat: 13.1939, lon: 79.8245 },
    { city: 'Vijayawada', description: 'Krishna delta', lat: 16.5062, lon: 80.6480 },
    { city: 'Machilipatnam', description: 'Rice city', lat: 15.7942, lon: 81.1304 },
    
    // ========== CENTRAL INDIA (15) ==========
    { city: 'Bhopal', description: 'Lake city', lat: 23.1815, lon: 77.4063 },
    { city: 'Indore', description: 'Holkar hub', lat: 22.7196, lon: 75.8577 },
    { city: 'Jabalpur', description: 'Diamond city', lat: 23.1815, lon: 79.6064 },
    { city: 'Khajuraho', description: 'Temple town', lat: 24.8318, lon: 79.9864 },
    { city: 'Pachmarhi', description: 'Satpura mountain', lat: 22.4934, lon: 78.4420 },
    { city: 'Orchha', description: 'Medieval town', lat: 25.2299, lon: 78.6106 },
    { city: 'Maheshwar', description: 'Narmada ghats', lat: 22.1751, lon: 75.5918 },
    { city: 'Mandu', description: 'Afghan ruins', lat: 22.3335, lon: 74.6171 },
    { city: 'Omkareshwar', description: 'Narmada island', lat: 22.4599, lon: 75.3301 },
    { city: 'Chitrakoot', description: 'Waterfall city', lat: 24.9050, lon: 78.3656 },
    { city: 'Rewa', description: 'Diamond district', lat: 24.5447, lon: 80.8583 },
    { city: 'Satna', description: 'Marble city', lat: 24.5939, lon: 80.8249 },
    { city: 'Gwalior', description: 'Fort city', lat: 26.2183, lon: 78.1692 },
    { city: 'Sheopur', description: 'Diamond town', lat: 25.0405, lon: 77.9693 },
    { city: 'Seoni', description: 'Mandla hub', lat: 22.8228, lon: 79.6706 },
    
    // ========== EAST INDIA (15) ==========
    { city: 'Patna', description: 'Bihar capital', lat: 25.5941, lon: 85.1376 },
    { city: 'Gaya', description: 'Buddhist capital', lat: 24.7955, lon: 85.0055 },
    { city: 'Bodhgaya', description: 'Enlightenment site', lat: 24.6955, lon: 85.1020 },
    { city: 'Rajgir', description: 'Nalanda ruins', lat: 25.3548, lon: 85.4371 },
    { city: 'Bodh Gaya', description: 'Bodhi tree temple', lat: 24.6955, lon: 85.1020 },
    { city: 'Muzaffarpur', description: 'Litchi city', lat: 26.1209, lon: 85.3849 },
    { city: 'Sasaram', description: 'Sher Shah city', lat: 24.9439, lon: 84.0265 },
    { city: 'Buxar', description: 'Historical town', lat: 25.5859, lon: 83.9847 },
    { city: 'Moghalsarai', description: 'Junction city', lat: 25.2598, lon: 83.8830 },
    { city: 'Gorakhpur', description: 'Temple city', lat: 26.7597, lon: 83.3724 },
    { city: 'Kushinagar', description: 'Buddha Nirvana site', lat: 26.7401, lon: 83.8881 },
    { city: 'Ayodhya', description: 'Ram temple city', lat: 26.7958, lon: 82.1957 },
    { city: 'Rameswaram', description: 'Temple beach', lat: 9.2876, lon: 79.3129 },
    { city: 'Dhanbad', description: 'Coal city', lat: 23.7957, lon: 86.4304 },
    { city: 'Asansol', description: 'Industrial hub', lat: 23.6888, lon: 86.9785 }
];

// ============= PETROL STATIONS DATABASE (With coordinates for route mapping) =============
const PETROL_STATIONS = {
    'Delhi': { lat: 28.7041, lon: 77.1025, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' },
        { brand: 'BPCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' },
        { brand: 'HPCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Mumbai': { lat: 19.0760, lon: 72.8777, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 11 PM' },
        { brand: 'BPCL', fuel: 'Petrol, Diesel', hours: '24/7' },
        { brand: 'HPCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Bangalore': { lat: 12.9716, lon: 77.5946, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' },
        { brand: 'BPCL', fuel: 'Petrol, Diesel', hours: '24/7' },
        { brand: 'HPCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Chennai': { lat: 13.0827, lon: 80.2707, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' },
        { brand: 'BPCL', fuel: 'Petrol, Diesel', hours: '24/7' },
        { brand: 'HPCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Pune': { lat: 18.5204, lon: 73.8567, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' },
        { brand: 'BPCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Hyderabad': { lat: 17.3850, lon: 78.4867, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' },
        { brand: 'BPCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Jaipur': { lat: 26.9124, lon: 75.7873, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' },
        { brand: 'BPCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Kolkata': { lat: 22.5726, lon: 88.3639, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' }
    ]},
    'Ahmedabad': { lat: 23.0225, lon: 72.5714, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' }
    ]},
    'Kochi': { lat: 9.9312, lon: 76.2673, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 10 PM' }
    ]},
    'Mysore': { lat: 12.2958, lon: 76.6394, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Coorg': { lat: 12.3382, lon: 75.7361, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 9 PM' }
    ]},
    'Ooty': { lat: 11.4102, lon: 76.7092, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 8 PM' }
    ]},
    'Hampi': { lat: 15.3349, lon: 76.4636, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 7 PM' }
    ]},
    'Gokarna': { lat: 14.5516, lon: 74.3186, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 8 PM' }
    ]},
    'Udaipur': { lat: 24.5854, lon: 73.7125, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Jodhpur': { lat: 26.2389, lon: 73.0243, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Jaisalmer': { lat: 26.9157, lon: 70.9083, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 9 PM' }
    ]},
    'Agra': { lat: 27.1767, lon: 78.0081, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' }
    ]},
    'Rishikesh': { lat: 30.0869, lon: 78.2676, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' }
    ]},
    'Chandigarh': { lat: 30.7333, lon: 76.7794, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' }
    ]},
    'Leh': { lat: 34.1526, lon: 77.5771, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: 'May-Oct' }
    ]},
    'Manali': { lat: 32.2396, lon: 77.1887, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: 'Apr-Oct' }
    ]},
    'Goa': { lat: 15.4909, lon: 73.8278, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Bhopal': { lat: 23.1815, lon: 77.4063, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' }
    ]},
    'Aligarh': { lat: 27.8974, lon: 77.8924, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Ayodhya': { lat: 26.7958, lon: 82.1957, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 9 PM' }
    ]},
    'Surat': { lat: 21.1458, lon: 72.8341, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' }
    ]},
    'Kanpur': { lat: 26.4499, lon: 80.3319, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Lucknow': { lat: 26.8467, lon: 80.9462, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' }
    ]},
    'Varanasi': { lat: 25.3201, lon: 82.9789, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Mathura': { lat: 27.4924, lon: 77.6737, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 10 PM' }
    ]},
    'Shimla': { lat: 31.7725, lon: 77.1884, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Indore': { lat: 22.7196, lon: 75.8577, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Pushkar': { lat: 26.4899, lon: 74.5510, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Ajmer': { lat: 26.0765, lon: 75.6472, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 10 PM' }
    ]},
    'Bikaner': { lat: 28.0229, lon: 71.8297, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel, CNG', hours: '24/7' }
    ]},
    'Wayanad': { lat: 11.5989, lon: 75.8760, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 9 PM' }
    ]},
    'Kodaikanal': { lat: 10.2381, lon: 77.4892, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '6 AM - 9 PM' }
    ]},
    'Salem': { lat: 11.6643, lon: 78.1460, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Madurai': { lat: 9.9252, lon: 78.1198, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Coimbatore': { lat: 11.0066, lon: 76.9969, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Tirupati': { lat: 13.1939, lon: 79.8245, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Vijayawada': { lat: 16.5062, lon: 80.6480, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Bhavnagar': { lat: 21.7645, lon: 72.1519, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]},
    'Rajkot': { lat: 22.3039, lon: 70.8022, pumps: [
        { brand: 'IOCL', fuel: 'Petrol, Diesel', hours: '24/7' }
    ]}
};

function getPetrolStationsAlongRoute(fromCity, toCity, fromDest, toDest) {
    // Static fallback list when live fuel lookup is unavailable.
    if (!fromDest || !toDest) return [];

    const routeStations = [];
    const vectorLat = toDest.lat - fromDest.lat;
    const vectorLon = toDest.lon - fromDest.lon;
    const vectorMagn = Math.sqrt(vectorLat * vectorLat + vectorLon * vectorLon);

    if (vectorMagn === 0) return [];

    const unitLat = vectorLat / vectorMagn;
    const unitLon = vectorLon / vectorMagn;

    for (const [city, stationData] of Object.entries(PETROL_STATIONS)) {
        if (!stationData.lat || !stationData.lon) continue;

        const cityVecLat = stationData.lat - fromDest.lat;
        const cityVecLon = stationData.lon - fromDest.lon;
        const dotProduct = cityVecLat * unitLat + cityVecLon * unitLon;
        const crossProduct = Math.abs(cityVecLat * unitLon - cityVecLon * unitLat);
        const perpDistKm = crossProduct * 111;
        const positionRatio = dotProduct / vectorMagn;
        const distFromSourceKm = dotProduct * 111 * 1.3;

        if (positionRatio > -0.05 && positionRatio < 1.05 && perpDistKm < 80) {
            routeStations.push({
                city,
                label: city,
                lat: stationData.lat,
                lon: stationData.lon,
                distFromStart: Math.max(0, distFromSourceKm),
                perpDist: perpDistKm,
                pumps: stationData.pumps,
                onRoute: perpDistKm < 30 ? 'Direct' : 'Nearby',
                source: 'Static fallback'
            });
        }
    }

    routeStations.sort((a, b) => a.distFromStart - b.distFromStart);
    return routeStations;
}

function haversineDistanceKm(lat1, lon1, lat2, lon2) {
    const earthRadiusKm = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function sampleRouteCoordinates(routeCoordinates, maxPoints = 18) {
    if (!Array.isArray(routeCoordinates) || routeCoordinates.length === 0) return [];
    if (routeCoordinates.length <= maxPoints) return routeCoordinates;

    const step = Math.max(1, Math.floor(routeCoordinates.length / maxPoints));
    const sampled = [];
    for (let index = 0; index < routeCoordinates.length; index += step) {
        sampled.push(routeCoordinates[index]);
    }

    const lastPoint = routeCoordinates[routeCoordinates.length - 1];
    const sampledLast = sampled[sampled.length - 1];
    if (sampledLast[0] !== lastPoint[0] || sampledLast[1] !== lastPoint[1]) {
        sampled.push(lastPoint);
    }

    return sampled;
}

function buildRouteDistanceIndex(routeCoordinates) {
    let cumulative = 0;
    const indexed = [];

    for (let index = 0; index < routeCoordinates.length; index++) {
        const [lon, lat] = routeCoordinates[index];
        if (index > 0) {
            const [prevLon, prevLat] = routeCoordinates[index - 1];
            cumulative += haversineDistanceKm(prevLat, prevLon, lat, lon);
        }
        indexed.push({ lat, lon, distanceKm: cumulative });
    }

    return indexed;
}

function getNearestRouteDistance(routeIndex, lat, lon) {
    if (!routeIndex.length) return { distanceKm: 0, offsetKm: 0 };

    let nearest = routeIndex[0];
    let minOffset = haversineDistanceKm(lat, lon, nearest.lat, nearest.lon);

    for (let index = 1; index < routeIndex.length; index++) {
        const candidate = routeIndex[index];
        const offset = haversineDistanceKm(lat, lon, candidate.lat, candidate.lon);
        if (offset < minOffset) {
            minOffset = offset;
            nearest = candidate;
        }
    }

    return { distanceKm: nearest.distanceKm, offsetKm: minOffset };
}

function getFuelOfferings(tags = {}) {
    const offerings = [];
    if (tags['fuel:diesel'] !== 'no') offerings.push('Diesel');
    if (tags['fuel:octane_91'] !== 'no' || tags['fuel:petrol'] !== 'no') offerings.push('Petrol');
    if (tags['fuel:cng'] === 'yes') offerings.push('CNG');
    if (tags['fuel:lpg'] === 'yes') offerings.push('LPG');
    return offerings.length ? offerings.join(', ') : 'Fuel available';
}

async function fetchMapplsFuelStationsNear(lat, lon, radiusM = 12000) {
    // Proxied through backend — Mappls API key is never exposed to the browser
    const url = `${API_BASE}/fuel-near?lat=${lat}&lon=${lon}&radius=${radiusM}`;
    const response = await fetch(url, {
        headers: SESSION_TOKEN ? { 'X-Session-Token': SESSION_TOKEN } : {}
    });
    if (!response.ok) throw new Error(`fuel-near proxy ${response.status}`);
    const data = await response.json();
    return (data.suggestedLocations || []);
}

async function getDynamicPetrolStationsAlongRoute(osrmRoute, fallbackStations) {
    if (!osrmRoute || !osrmRoute.geometry || !Array.isArray(osrmRoute.geometry.coordinates)) {
        return fallbackStations;
    }

    const routeCoords = osrmRoute.geometry.coordinates;

    // Scale sample points and search radius dynamically by route length
    const routeIndex = buildRouteDistanceIndex(routeCoords);
    const totalRouteKm = routeIndex.length ? routeIndex[routeIndex.length - 1].distanceKm : 0;

    // For 0-100 km: 20 pts / 10km radius. For 100-200 km: 30 pts / 15km radius.
    // For 200-400 km: 40 pts / 18km radius. 400 km+: 50 pts / 20km radius.
    let sampleCount, searchRadiusM, filterKm;
    if (totalRouteKm <= 100) {
        sampleCount = 20; searchRadiusM = 10000; filterKm = 12;
    } else if (totalRouteKm <= 200) {
        sampleCount = 30; searchRadiusM = 15000; filterKm = 18;
    } else if (totalRouteKm <= 400) {
        sampleCount = 40; searchRadiusM = 18000; filterKm = 20;
    } else {
        sampleCount = 50; searchRadiusM = 20000; filterKm = 22;
    }

    const sampledPoints = sampleRouteCoordinates(routeCoords, sampleCount);
    if (!sampledPoints.length) return fallbackStations;

    const uniqueStations = new Map();

    // --- Primary: Mappls Nearby Search ---
    try {
        const mapplsResults = await Promise.allSettled(
            sampledPoints.map(([lon, lat]) => fetchMapplsFuelStationsNear(lat, lon, searchRadiusM))
        );

        mapplsResults.forEach(result => {
            if (result.status !== 'fulfilled') return;
            (result.value || []).forEach(place => {
                const lat = parseFloat(place.latitude);
                const lon = parseFloat(place.longitude);
                if (isNaN(lat) || isNaN(lon)) return;

                const key = `${Math.round(lat * 10000)}:${Math.round(lon * 10000)}`;
                if (uniqueStations.has(key)) return;

                const nearest = getNearestRouteDistance(routeIndex, lat, lon);
                if (nearest.offsetKm > filterKm) return;

                const brand = place.brandName || place.placeName || 'Fuel Station';
                const locality = [place.subSubLocality, place.subLocality, place.city, place.state]
                    .filter(Boolean).join(', ');

                uniqueStations.set(key, {
                    city: place.city || place.state || brand,
                    label: place.placeName || brand,
                    lat,
                    lon,
                    locality,
                    distFromStart: nearest.distanceKm,
                    perpDist: nearest.offsetKm,
                    pumps: [{
                        brand,
                        fuel: 'Petrol, Diesel',
                        hours: '24 hrs'
                    }],
                    onRoute: nearest.offsetKm <= 2 ? 'Direct' : 'Nearby',
                    source: 'Mappls'
                });
            });
        });

        if (uniqueStations.size > 0) {
            return Array.from(uniqueStations.values()).sort((a, b) => a.distFromStart - b.distFromStart);
        }
    } catch (mapplsError) {
        console.warn('Mappls fuel lookup failed, trying Overpass:', mapplsError);
    }

    // --- Fallback: OpenStreetMap Overpass API ---
    try {
        const overpassRadius = Math.round(searchRadiusM * 0.8); // slightly tighter for OSM
        const queryParts = sampledPoints.map(([lon, lat]) =>
            `node["amenity"="fuel"](around:${overpassRadius},${lat},${lon});way["amenity"="fuel"](around:${overpassRadius},${lat},${lon});`
        );
        const overpassQuery = `[out:json][timeout:25];(${queryParts.join('')});out center tags;`;

        const response = await fetch(`${API_BASE}/overpass`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(SESSION_TOKEN ? { 'X-Session-Token': SESSION_TOKEN } : {})
            },
            body: JSON.stringify({ query: overpassQuery })
        });

        if (!response.ok) return fallbackStations;

        const data = await response.json();
        if (!data.elements || !data.elements.length) return fallbackStations;

        data.elements.forEach(element => {
            const lat = element.lat || (element.center && element.center.lat);
            const lon = element.lon || (element.center && element.center.lon);
            if (typeof lat !== 'number' || typeof lon !== 'number') return;

            const key = `${Math.round(lat * 10000)}:${Math.round(lon * 10000)}`;
            if (uniqueStations.has(key)) return;

            const nearest = getNearestRouteDistance(routeIndex, lat, lon);
            if (nearest.offsetKm > filterKm) return;

            const tags = element.tags || {};
            const label = tags.name || tags.brand || tags.operator || 'Fuel Station';
            const locality = [tags['addr:city'], tags['addr:suburb'], tags['addr:state']].filter(Boolean).join(', ');

            uniqueStations.set(key, {
                city: tags['addr:city'] || locality || label,
                label,
                lat,
                lon,
                locality,
                distFromStart: nearest.distanceKm,
                perpDist: nearest.offsetKm,
                pumps: [{
                    brand: tags.brand || tags.operator || 'Fuel Station',
                    fuel: getFuelOfferings(tags),
                    hours: tags.opening_hours || 'Hours not listed'
                }],
                onRoute: nearest.offsetKm <= 2 ? 'Direct' : 'Nearby',
                source: 'OpenStreetMap'
            });
        });

        const liveStations = Array.from(uniqueStations.values()).sort((a, b) => a.distFromStart - b.distFromStart);
        return liveStations.length ? liveStations : fallbackStations;
    } catch (overpassError) {
        console.warn('Overpass fallback also failed:', overpassError);
        return fallbackStations;
    }
}

function getNearbyPetrolStations(city) {
    // Fast O(1) lookup
    if (!city || !PETROL_STATIONS[city]) return [];
    return PETROL_STATIONS[city].pumps || [];
}

// ─── Embedded Route Map (Leaflet) ────────────────────────────────────────────
let _tripMapInstance = null;

async function initTripRouteMap(osrmRoute, fuelStations, fromDest, toDest, fromVal, toVal) {
    if (typeof L === 'undefined') return;
    if (_tripMapInstance) { _tripMapInstance.remove(); _tripMapInstance = null; }

    const container = document.getElementById('trip-route-map');
    if (!container) return;

    const midLat = (fromDest.lat + toDest.lat) / 2;
    const midLon = (fromDest.lon + toDest.lon) / 2;
    const map = L.map('trip-route-map', { zoomControl: true }).setView([midLat, midLon], 7);
    _tripMapInstance = map;

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 18
    }).addTo(map);

    // Draw OSRM route polyline
    if (osrmRoute && osrmRoute.geometry && Array.isArray(osrmRoute.geometry.coordinates)) {
        const latlngs = osrmRoute.geometry.coordinates.map(([lon, lat]) => [lat, lon]);
        const routeLine = L.polyline(latlngs, { color: '#3b82f6', weight: 5, opacity: 0.85 }).addTo(map);
        map.fitBounds(routeLine.getBounds(), { padding: [40, 40] });
    }

    // Start / End labels
    const makeLabel = (emoji, text, bg) => L.divIcon({
        html: `<div style="background:${bg};color:white;padding:2px 8px;border-radius:5px;font-size:11px;font-weight:bold;white-space:nowrap;box-shadow:0 2px 4px rgba(0,0,0,0.4)">${emoji} ${text}</div>`,
        className: '', iconAnchor: [0, 14]
    });
    L.marker([fromDest.lat, fromDest.lon], { icon: makeLabel('🚦', fromVal, '#10b981') }).addTo(map);
    L.marker([toDest.lat, toDest.lon],   { icon: makeLabel('🏁', toVal,   '#ef4444') }).addTo(map);

    // Map legend
    const legend = L.control({ position: 'bottomright' });
    legend.onAdd = () => {
        const div = L.DomUtil.create('div');
        div.style.cssText = 'background:white;padding:8px 10px;border-radius:6px;font-size:12px;line-height:1.8;box-shadow:0 2px 6px rgba(0,0,0,0.2)';
        div.innerHTML = '<b>Map Legend</b><br>⛽ Fuel Station<br>🍽️ Food / Dhaba<br>🚦 Start &nbsp; 🏁 End';
        return div;
    };
    legend.addTo(map);

    // Fuel station markers
    const fuelIcon = L.divIcon({ html: '<span style="font-size:20px;filter:drop-shadow(0 1px 3px #000)">⛽</span>', className: '', iconSize: [24, 24], iconAnchor: [12, 12] });
    (fuelStations || []).forEach(station => {
        if (typeof station.lat !== 'number' || typeof station.lon !== 'number') return;
        L.marker([station.lat, station.lon], { icon: fuelIcon })
            .bindPopup(`<b>${station.label || station.city}</b><br>${station.locality || ''}<br><small>⛽ ${station.pumps?.[0]?.fuel || 'Fuel available'}</small><br><small>Source: ${station.source}</small>`)
            .addTo(map);
    });

    // Food/dhaba markers — fetched async and added after map renders
    try {
        const foodStations = await getFoodStationsAlongRoute(osrmRoute);
        const foodIcon = L.divIcon({ html: '<span style="font-size:20px;filter:drop-shadow(0 1px 3px #000)">🍽️</span>', className: '', iconSize: [24, 24], iconAnchor: [12, 12] });
        foodStations.forEach(f => {
            L.marker([f.lat, f.lon], { icon: foodIcon })
                .bindPopup(`<b>${f.name}</b><br>${f.locality || ''}<br><small>${f.type}</small>`)
                .addTo(map);
        });
    } catch (e) {
        console.warn('Food markers on map failed:', e);
    }
}

async function getFoodStationsAlongRoute(osrmRoute) {
    if (!osrmRoute || !osrmRoute.geometry || !Array.isArray(osrmRoute.geometry.coordinates)) return [];

    const sampledPoints = sampleRouteCoordinates(osrmRoute.geometry.coordinates, 12);
    if (!sampledPoints.length) return [];

    const routeIndex = buildRouteDistanceIndex(osrmRoute.geometry.coordinates);
    const queryParts = sampledPoints.map(([lon, lat]) =>
        `node["amenity"~"^(restaurant|fast_food|cafe|food_court)$"](around:5000,${lat},${lon});`
    );
    const overpassQuery = `[out:json][timeout:20];(${queryParts.join('')});out center tags;`;

    const response = await fetch(`${API_BASE}/overpass`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...(SESSION_TOKEN ? { 'X-Session-Token': SESSION_TOKEN } : {})
        },
        body: JSON.stringify({ query: overpassQuery })
    });
    if (!response.ok) return [];

    const data = await response.json();
    if (!data.elements || !data.elements.length) return [];

    const unique = new Map();
    data.elements.forEach(el => {
        const lat = el.lat || (el.center && el.center.lat);
        const lon = el.lon || (el.center && el.center.lon);
        if (typeof lat !== 'number' || typeof lon !== 'number') return;

        const key = `${Math.round(lat * 10000)}:${Math.round(lon * 10000)}`;
        if (unique.has(key)) return;

        const nearest = getNearestRouteDistance(routeIndex, lat, lon);
        if (nearest.offsetKm > 8) return;

        const tags = el.tags || {};
        const name = tags.name || tags.brand || 'Dhaba/Restaurant';
        const locality = [tags['addr:city'], tags['addr:suburb']].filter(Boolean).join(', ');
        const typeMap = { restaurant: 'Restaurant', fast_food: 'Fast Food', cafe: 'Café', food_court: 'Food Court' };
        const type = typeMap[tags.amenity] || 'Dhaba/Eatery';

        unique.set(key, { lat, lon, name, locality, type });
    });

    return Array.from(unique.values());
}
// ─────────────────────────────────────────────────────────────────────────────

const PHOTO_LOCATIONS = [
    // ===== HIMALAYAS (18) =====
    { name: 'Khardung La Pass', region: 'himalayas', location: 'Ladakh', description: 'World\'s highest motorable pass at 17,582 ft on Leh-Nubra road', bestTime: 'July to September', photoUrl: 'images/khardung_la_pass.jpg' },
    { name: 'Pangong Tso Lake', region: 'himalayas', location: 'Ladakh', description: 'Iconic high-altitude lake with prayer flags and colour-shifting waters', bestTime: 'July to September', photoUrl: 'images/pangong_tso_lake.jpg' },
    { name: 'Leh-Manali Highway', region: 'himalayas', location: 'Ladakh', description: '479 km legendary biker highway through five mountain passes', bestTime: 'June to October', photoUrl: 'images/leh_manali_highway.jpg' },
    { name: 'Magnetic Hill Road', region: 'himalayas', location: 'Ladakh', description: 'Gravity-defying stretch on Leh-Kargil highway', bestTime: 'June to October', photoUrl: 'images/magnetic_hill_road.jpg' },
    { name: 'Nubra Valley Road', region: 'himalayas', location: 'Ladakh', description: 'Sand dunes and double-humped camels via Khardung La', bestTime: 'July to September', photoUrl: 'images/nubra_valley_road.jpg' },
    { name: 'Manali Valley Ride', region: 'himalayas', location: 'Himachal Pradesh', description: 'Pine forests and Beas river along the Kullu-Manali highway', bestTime: 'May to October', photoUrl: 'images/manali_valley_ride.jpg' },
    { name: 'Rohtang Pass', region: 'himalayas', location: 'Himachal Pradesh', description: '13,054 ft pass connecting Manali to Lahaul-Spiti valley', bestTime: 'May to October', photoUrl: 'images/rohtang_pass.jpg' },
    { name: 'Spiti Valley Circuit', region: 'himalayas', location: 'Himachal Pradesh', description: 'Cold desert moonscape via Kunzum Pass and barren mountains', bestTime: 'June to September', photoUrl: 'images/spiti_valley_circuit.jpg' },
    { name: 'Key Monastery Road', region: 'himalayas', location: 'Himachal Pradesh', description: 'Dramatic cliff-side monastery above Spiti River at 13,668 ft', bestTime: 'June to October', photoUrl: 'images/key_monastery_road.jpg' },
    { name: 'Shimla-Kalka Highway', region: 'himalayas', location: 'Himachal Pradesh', description: 'Winding 96 km heritage road with 800+ curves alongside toy train', bestTime: 'Year-round', photoUrl: 'images/shimla_kalka_highway.jpg' },
    { name: 'Kasol-Kheerganga Road', region: 'himalayas', location: 'Himachal Pradesh', description: 'Parvati Valley backpacker route through pine and cedar forests', bestTime: 'March to June', photoUrl: 'images/kasol_kheerganga_road.jpg' },
    { name: 'Rishikesh-Badrinath Highway', region: 'himalayas', location: 'Uttarakhand', description: 'NH-7 along Ganges and Alaknanda rivers to sacred Badrinath', bestTime: 'May to October', photoUrl: 'images/rishikesh_badrinath_highway.jpg' },
    { name: 'Mussoorie Hill Road', region: 'himalayas', location: 'Uttarakhand', description: 'Queen of Hills with Doon Valley views and misty hairpin bends', bestTime: 'March to June', photoUrl: 'images/mussoorie_hill_road.jpg' },
    { name: 'Auli Meadows Road', region: 'himalayas', location: 'Uttarakhand', description: 'Ski resort road with panoramic Nanda Devi peak views', bestTime: 'March to June', photoUrl: 'images/auli_meadows_road.jpg' },
    { name: 'Chopta-Tungnath Road', region: 'himalayas', location: 'Uttarakhand', description: 'Mini Switzerland of India — rhododendron forests and meadows', bestTime: 'March to June', photoUrl: 'images/chopta_tungnath_road.jpg' },
    { name: 'Nainital Lake Drive', region: 'himalayas', location: 'Uttarakhand', description: 'Scenic loop around emerald Naini Lake surrounded by hills', bestTime: 'May to October', photoUrl: 'images/nainital_lake_drive.jpg' },
    { name: 'Srinagar-Sonmarg Highway', region: 'himalayas', location: 'Jammu & Kashmir', description: 'Gateway to Ladakh through meadows of gold and Zoji La pass', bestTime: 'June to September', photoUrl: 'images/srinagar_sonmarg_highway.jpg' },
    { name: 'Pahalgam Valley Road', region: 'himalayas', location: 'Jammu & Kashmir', description: 'Lidder River valley with pine forests and Aru Valley detours', bestTime: 'May to September', photoUrl: 'images/pahalgam_valley_road.jpg' },

    // ===== NORTHEAST (8) =====
    { name: 'Tawang Monastery Road', region: 'northeast', location: 'Arunachal Pradesh', description: 'World\'s 2nd largest monastery via Sela Pass at 13,700 ft', bestTime: 'October to April', photoUrl: 'images/tawang_monastery_road.jpg' },
    { name: 'Sela Pass Highway', region: 'northeast', location: 'Arunachal Pradesh', description: 'Snow-covered pass with Paradise Lake on Tezpur-Tawang route', bestTime: 'March to May', photoUrl: 'images/sela_pass_highway.jpg' },
    { name: 'Cherrapunji-Dawki Road', region: 'northeast', location: 'Meghalaya', description: 'Living root bridges and Asia\'s cleanest river with crystal water', bestTime: 'October to May', photoUrl: 'images/cherrapunji_dawki_road.jpg' },
    { name: 'Shillong Plateau', region: 'northeast', location: 'Meghalaya', description: 'Scotland of the East with rolling hills and waterfalls', bestTime: 'October to May', photoUrl: 'images/shillong_plateau.jpg' },
    { name: 'Darjeeling Tea Route', region: 'northeast', location: 'West Bengal', description: 'Winding roads through tea estates with Kanchenjunga views', bestTime: 'October to May', photoUrl: 'images/darjeeling_tea_route.jpg' },
    { name: 'Gangtok-Nathula Road', region: 'northeast', location: 'Sikkim', description: 'Indo-China border road at 14,140 ft with Tsomgo Lake stop', bestTime: 'March to May', photoUrl: 'images/gangtok_nathula_road.jpg' },
    { name: 'Kaziranga Highway', region: 'northeast', location: 'Assam', description: 'NH-37 through one-horned rhino country and tea gardens', bestTime: 'November to April', photoUrl: 'images/kaziranga_highway.jpg' },
    { name: 'Imphal-Moreh Highway', region: 'northeast', location: 'Manipur', description: 'Indo-Myanmar border road through lush Manipur hills', bestTime: 'October to April', photoUrl: 'images/imphal_moreh_highway.jpg' },

    // ===== RAJASTHAN (8) =====
    { name: 'Jaipur Hawa Mahal Road', region: 'rajasthan', location: 'Rajasthan', description: 'Pink City heritage ride past Hawa Mahal and Amber Fort', bestTime: 'November to February', photoUrl: 'images/jaipur_hawa_mahal_road.jpg' },
    { name: 'Jodhpur Blue City', region: 'rajasthan', location: 'Rajasthan', description: 'Mehrangarh Fort views over blue-painted old city houses', bestTime: 'October to March', photoUrl: 'images/jodhpur_blue_city.jpg' },
    { name: 'Udaipur Lake Palace', region: 'rajasthan', location: 'Rajasthan', description: 'Venice of the East — Lake Pichola and floating palace views', bestTime: 'October to March', photoUrl: 'images/udaipur_lake_palace.jpg' },
    { name: 'Jaisalmer Desert Highway', region: 'rajasthan', location: 'Rajasthan', description: 'Golden Fort and Sam Sand Dunes via straight desert highway', bestTime: 'October to March', photoUrl: 'images/jaisalmer_desert_highway.jpg' },
    { name: 'Mount Abu Hill Road', region: 'rajasthan', location: 'Rajasthan', description: 'Rajasthan\'s only hill station with 28 hairpin bends and Dilwara temples', bestTime: 'June to September', photoUrl: 'images/mount_abu_hill_road.jpg' },
    { name: 'Pushkar Desert Road', region: 'rajasthan', location: 'Rajasthan', description: 'Sacred lake town via desert highway — camel fair country', bestTime: 'October to February', photoUrl: 'images/pushkar_desert_road.jpg' },
    { name: 'Ranthambore Route', region: 'rajasthan', location: 'Rajasthan', description: 'NH-11 through tiger country with ancient fort views', bestTime: 'October to June', photoUrl: 'images/ranthambore_route.jpg' },
    { name: 'Bundi Stepwell Road', region: 'rajasthan', location: 'Rajasthan', description: 'Hidden gem with Taragarh Fort and 50+ ancient stepwells', bestTime: 'October to March', photoUrl: 'images/bundi_stepwell_road.jpg' },

    // ===== SOUTH INDIA (12) =====
    { name: 'Munnar Tea Plantations', region: 'south', location: 'Kerala', description: 'Emerald tea carpets and 36 hairpin bends on Munnar highway', bestTime: 'September to May', photoUrl: 'images/munnar_tea_plantations.jpg' },
    { name: 'Alleppey Backwaters Road', region: 'south', location: 'Kerala', description: 'Houseboat country along palm-lined backwater canals', bestTime: 'August to March', photoUrl: 'images/alleppey_backwaters_road.jpg' },
    { name: 'Wayanad Ghats Road', region: 'south', location: 'Kerala', description: 'Thamarassery Ghat road with 9 hairpin turns through dense forest', bestTime: 'October to May', photoUrl: 'images/wayanad_ghats_road.jpg' },
    { name: 'Ooty-Coonoor Hill Road', region: 'south', location: 'Tamil Nadu', description: '36 hairpin bends through Nilgiri Blue Mountain eucalyptus forests', bestTime: 'October to June', photoUrl: 'images/ooty_coonoor_hill_road.jpg' },
    { name: 'Kanyakumari Coastal Road', region: 'south', location: 'Tamil Nadu', description: 'Land\'s end where Bay of Bengal, Arabian Sea, and Indian Ocean meet', bestTime: 'October to February', photoUrl: 'images/kanyakumari_coastal_road.jpg' },
    { name: 'Kodaikanal Lake Road', region: 'south', location: 'Tamil Nadu', description: 'Princess of Hill Stations — star-shaped lake and coaker\'s walk', bestTime: 'October to June', photoUrl: 'images/kodaikanal_lake_road.jpg' },
    { name: 'Bangalore-Coorg Highway', region: 'south', location: 'Karnataka', description: 'NH-275 through coffee country with Abbey Falls and misty hills', bestTime: 'August to March', photoUrl: 'images/bangalore_coorg_highway.jpg' },
    { name: 'Chikmagalur Coffee Trail', region: 'south', location: 'Karnataka', description: 'Mullayanagiri peak and coffee estate roads in Western Ghats', bestTime: 'September to February', photoUrl: 'images/chikmagalur_coffee_trail.jpg' },
    { name: 'Hampi Heritage Road', region: 'south', location: 'Karnataka', description: 'Boulder-strewn Vijayanagara ruins on Tungabhadra riverbank', bestTime: 'October to March', photoUrl: 'images/hampi_heritage_road.jpg' },
    { name: 'Mysore-Ooty Highway', region: 'south', location: 'Karnataka', description: 'Bandipur Tiger Reserve highway with elephant sightings', bestTime: 'October to June', photoUrl: 'images/mysore_ooty_highway.jpg' },
    { name: 'Araku Valley Road', region: 'south', location: 'Andhra Pradesh', description: 'Borra Caves and tribal museum via Eastern Ghats hairpin bends', bestTime: 'October to March', photoUrl: 'images/araku_valley_road.jpg' },
    { name: 'Hyderabad-Bidar Heritage Route', region: 'south', location: 'Telangana', description: 'Deccan plateau ride past Bidar Fort and Bahmani tombs', bestTime: 'October to February', photoUrl: 'images/hyderabad_bidar_heritage_route.jpg' },

    // ===== WEST (10) =====
    { name: 'Goa Coastal Highway', region: 'west', location: 'Goa', description: 'NH-66 beach-hopping route — Baga, Anjuna, Palolem, Chapora Fort', bestTime: 'November to February', photoUrl: 'images/goa_coastal_highway.jpg' },
    { name: 'Mumbai-Pune Expressway', region: 'west', location: 'Maharashtra', description: 'India\'s first 6-lane expressway through Sahyadri ghats', bestTime: 'Year-round', photoUrl: 'images/mumbai_pune_expressway.jpg' },
    { name: 'Lonavala-Khandala Pass', region: 'west', location: 'Maharashtra', description: 'Monsoon paradise with Tiger\'s Leap and Bhushi Dam waterfalls', bestTime: 'June to September', photoUrl: 'images/lonavala_khandala_pass.jpg' },
    { name: 'Mumbai Coastal Road', region: 'west', location: 'Maharashtra', description: 'Sea-link and Marine Drive ride along Arabian Sea promenade', bestTime: 'November to February', photoUrl: 'images/mumbai_coastal_road.jpg' },
    { name: 'Mahabaleshwar Hill Road', region: 'west', location: 'Maharashtra', description: 'Strawberry country with Arthur\'s Seat cliff-edge viewpoints', bestTime: 'October to June', photoUrl: 'images/mahabaleshwar_hill_road.jpg' },
    { name: 'Nashik Vineyard Circuit', region: 'west', location: 'Maharashtra', description: 'Wine capital of India with Sula Vineyards and Trimbakeshwar temple', bestTime: 'October to February', photoUrl: 'images/nashik_vineyard_circuit.jpg' },
    { name: 'Rann of Kutch Highway', region: 'west', location: 'Gujarat', description: 'White salt desert highway — surreal moonscape extending to horizon', bestTime: 'November to February', photoUrl: 'images/rann_of_kutch_highway.jpg' },
    { name: 'Diu Island Coastal Road', region: 'west', location: 'Gujarat', description: 'Portuguese fort island with Nagoa Beach and seafront promenade', bestTime: 'October to February', photoUrl: 'images/diu_island_coastal_road.jpg' },
    { name: 'Dwarka Coastal Highway', region: 'west', location: 'Gujarat', description: 'Sacred pilgrimage ride to Dwarkadhish Temple on Arabian Sea coast', bestTime: 'October to March', photoUrl: 'images/dwarka_coastal_highway.jpg' },
    { name: 'Saputara Hill Station Road', region: 'west', location: 'Gujarat', description: 'Gujarat\'s only hill station with Dang forest and Gira Falls', bestTime: 'June to October', photoUrl: 'images/saputara_hill_station_road.jpg' },

    // ===== CENTRAL (7) =====
    { name: 'Khajuraho Temple Route', region: 'central', location: 'Madhya Pradesh', description: 'UNESCO temples with intricate carvings on Jhansi-Khajuraho NH', bestTime: 'October to March', photoUrl: 'images/khajuraho_temple_route.jpg' },
    { name: 'Pachmarhi Hill Road', region: 'central', location: 'Madhya Pradesh', description: 'Queen of Satpura — waterfalls, caves and Bee Fall forest road', bestTime: 'October to June', photoUrl: 'images/pachmarhi_hill_road.jpg' },
    { name: 'Bhopal Lake Circuit', region: 'central', location: 'Madhya Pradesh', description: 'City of Lakes ride past Upper and Lower lakes to Sanchi Stupa', bestTime: 'October to March', photoUrl: 'images/bhopal_lake_circuit.jpg' },
    { name: 'Orchha Heritage Road', region: 'central', location: 'Madhya Pradesh', description: 'Medieval Bundela palaces and cenotaphs on Betwa riverbank', bestTime: 'October to March', photoUrl: 'images/orchha_heritage_road.jpg' },
    { name: 'Maheshwar Narmada Road', region: 'central', location: 'Madhya Pradesh', description: 'Holkar fort and ghats along holy Narmada river', bestTime: 'October to March', photoUrl: 'images/maheshwar_narmada_road.jpg' },
    { name: 'Chitrakoot Falls Road', region: 'central', location: 'Madhya Pradesh', description: 'India\'s Niagara — horseshoe falls on the Indravati River', bestTime: 'July to October', photoUrl: 'images/chitrakoot_falls_road.jpg' },
    { name: 'Amarkantak Forest Highway', region: 'central', location: 'Madhya Pradesh', description: 'Origin of Narmada and Son rivers in dense Maikal Hills forest', bestTime: 'October to March', photoUrl: 'images/amarkantak_forest_highway.jpg' },

    // ===== EAST (10) =====
    { name: 'Varanasi Ghats Road', region: 'east', location: 'Uttar Pradesh', description: 'Spiritual capital ride along 84+ ancient ghats on River Ganges', bestTime: 'October to March', photoUrl: 'images/varanasi_ghats_road.jpg' },
    { name: 'Agra-Fatehpur Sikri Highway', region: 'east', location: 'Uttar Pradesh', description: 'Taj Mahal to Mughal ghost city via smooth NH-11 expressway', bestTime: 'October to March', photoUrl: 'images/agra_fatehpur_sikri_highway.jpg' },
    { name: 'Lucknow Heritage Road', region: 'east', location: 'Uttar Pradesh', description: 'Nawabi city ride past Bara Imambara, Rumi Darwaza, and Chowk bazaar', bestTime: 'October to March', photoUrl: 'images/lucknow_heritage_road.jpg' },
    { name: 'Konark-Puri Coastal Road', region: 'east', location: 'Odisha', description: 'Marine Drive connecting Sun Temple to Jagannath Temple along Bay of Bengal', bestTime: 'October to March', photoUrl: 'images/konark_puri_coastal_road.jpg' },
    { name: 'Darjeeling Loop Road', region: 'east', location: 'West Bengal', description: 'Hill cart road alongside Darjeeling Himalayan Railway toy train', bestTime: 'October to May', photoUrl: 'images/darjeeling_loop_road.jpg' },
    { name: 'Kolkata-Digha Coastal Road', region: 'east', location: 'West Bengal', description: 'NH-16 to Bay of Bengal beach town through rural Bengal', bestTime: 'October to March', photoUrl: 'images/kolkata_digha_coastal_road.jpg' },
    { name: 'Jamshedpur-Dalma Road', region: 'east', location: 'Jharkhand', description: 'Dalma Wildlife Sanctuary road with elephant sightings and forests', bestTime: 'October to March', photoUrl: 'images/jamshedpur_dalma_road.jpg' },
    { name: 'Ranchi Plateau Highway', region: 'east', location: 'Jharkhand', description: 'Chota Nagpur Plateau ride to Hundru and Dassam waterfalls', bestTime: 'October to March', photoUrl: 'images/ranchi_plateau_highway.jpg' },
    { name: 'Rajgir Heritage Road', region: 'east', location: 'Bihar', description: 'Ancient Nalanda University ruins and hot springs via NH-31', bestTime: 'October to March', photoUrl: 'images/rajgir_heritage_road.jpg' },
    { name: 'Bodh Gaya Pilgrimage Road', region: 'east', location: 'Bihar', description: 'Mahabodhi Temple — Buddha\'s enlightenment site under sacred Bodhi tree', bestTime: 'October to March', photoUrl: 'images/bodh_gaya_pilgrimage_road.jpg' }
];

const VENDOR_GEAR = [
    { name: 'BikeNBiker', logo: '\u{1F3C6}', type: 'Premium', description: 'Complete bike gear ecosystem', pricing: { Helmet: '\u20B95,000-15,000', Jacket: '\u20B93,000-8,000', Gloves: '\u20B91,000-3,000' } },
    { name: 'Ryders Arena', logo: '\u{1F6CD}\uFE0F', type: 'Multi-Brand', description: "India's largest biker gear store", pricing: { Helmet: '\u20B92,000-20,000', Jacket: '\u20B92,000-10,000', Boots: '\u20B91,500-5,000' } },
    { name: 'Motodrift', logo: '\u26A1', type: 'Performance', description: 'Sports and racing gear', pricing: { Helmet: '\u20B98,000-30,000', Leathers: '\u20B95,000-15,000', Gloves: '\u20B92,000-5,000' } }
];

// ============= GEAR RECOMMENDATIONS (Source: r/indianbikes, r/motorcyclegear) =============
const GEAR_RECOMMENDATIONS = {
    helmets: [
        { brand: 'SMK', model: 'Typhoon', price: '\u20B98,000-10,000', cert: 'ECE 22.06', rating: 5, note: 'Reliable and affordable. "Get a helmet from SMK for around 8-10k, ECE 06 ones."', recommended: true },
        { brand: 'KYT', model: 'TT Course / R2R Pro', price: '\u20B910,000-18,000', cert: 'ECE 22.06', rating: 5, note: 'Popular for quality and safety certifications. Premium choice for sport riders.', recommended: true },
        { brand: 'LS2', model: 'FF320 Evo / FF800 Storm II', price: '\u20B95,000-15,000', cert: 'ECE 22.06', rating: 5, note: 'Recommended for new riders. FF800 Storm II is a solid upgrade option.', recommended: true },
        { brand: 'MT Helmets', model: 'Thunder 3 Pro', price: '\u20B94,000-7,000', cert: 'ECE 22.05', rating: 4, note: 'Good range with decent safety ratings. Budget-friendly starter helmet.' },
        { brand: 'Axor', model: 'Apex Hunter / Helmet Range', price: '\u20B93,400-8,000', cert: 'ISI/ECE/DOT', rating: 4, note: 'Budget-friendly with decent protection. "Buy Axor Hunter for 3400 from Amazon. ECE 22.06."' },
        { brand: 'Studds', model: 'Various', price: '\u20B91,500-4,000', cert: 'ISI', rating: 3, note: 'Entry-level Indian brand. ISI certified, good for daily city commute budget.' }
    ],
    jackets: [
        { brand: 'Viaterra', model: 'Miller / Kruger Air', price: '\u20B98,000-12,000', cert: 'CE Level 2', rating: 5, note: '"Viaterra has been in the game long before these brands in India market." Custom-fit options, great quality.', recommended: true },
        { brand: 'Rynox', model: 'Air GT4 / Tornado Pro 4', price: '\u20B94,000-8,000', cert: 'CE Level 1/2', rating: 4, note: '"Rynox is good for gear. Quality is second to none." Mass market but reliable protection.', recommended: true },
        { brand: 'Solace', model: 'AIR-X V3 / Range', price: '\u20B94,000-10,000', cert: 'CE', rating: 5, note: '"People sleeping on Solace need to think again. Super comfy and decent safety rating."', recommended: true },
        { brand: 'LS2', model: 'Riding Jackets', price: '\u20B96,000-12,000', cert: 'CE', rating: 5, note: '"I upgraded from Rynox to LS2. LS2 is far superior and comfortable." Premium feel.' },
        { brand: 'Raida', model: 'Rover / Range', price: '\u20B95,000-10,000', cert: 'CE', rating: 4, note: 'Good safety ratings and comfort at reasonable price. Solid touring option.' },
        { brand: 'Scala', model: 'Marvel V2', price: '\u20B95,000-7,000', cert: 'CE', rating: 4, note: 'Good fit and quality. Slightly shorter cut than usual. Good budget touring jacket.' },
        { brand: 'Macna', model: 'Sunrise / Range', price: '\u20B910,000-20,000', cert: 'CE Level 2', rating: 5, note: 'International brand, premium quality. Long-lasting — riders using 7+ years.' }
    ],
    pants: [
        { brand: 'Rynox', model: 'Air GT / Tornado Pro', price: '\u20B94,000-8,000', cert: 'CE', rating: 4, note: '"Pants Rynox Air GT are good, also check Raida and Solace." Good ventilation.', recommended: true },
        { brand: 'Solace', model: 'Riding Pants', price: '\u20B94,000-10,000', cert: 'CE', rating: 4, note: 'Range of riding pants with good safety features. Comfortable for long rides.', recommended: true },
        { brand: 'Pando Moto', model: 'AAA Rated Jeans', price: '\u20B910,000-18,000', cert: 'AAA CE', rating: 5, note: '"I got Pando Moto pants AAA rated and that solved most of the problem." Premium riding jeans.' },
        { brand: 'Viaterra', model: 'Kruger Air Pants', price: '\u20B98,000-12,000', cert: 'CE Level 2', rating: 5, note: 'Excellent touring pants. Kruger Air set (jacket + pants) available for ~19.5k.' },
        { brand: 'Aspida', model: 'Proteus', price: '\u20B95,000-9,000', cert: 'CE', rating: 4, note: 'Reliable touring pants, riders report 7+ years of usage.' }
    ],
    gloves: [
        { brand: 'Viaterra', model: 'Holeshot / Holeshot Pro', price: '\u20B93,400-4,500', cert: 'CE (Knox SPS)', rating: 5, note: '"Buy gloves with Knox SPS. Solace Rival/Viaterra Holeshot." Excellent knuckle protection.', recommended: true },
        { brand: 'Rynox', model: 'Air GT', price: '\u20B93,200', cert: 'CE', rating: 4, note: 'Popular choice for comfort and protection. Good for daily use and touring.', recommended: true },
        { brand: 'Shield', model: 'Viper 2.0', price: '\u20B92,500-3,500', cert: 'CE', rating: 4, note: 'Full gauntlet gloves. Good safety and comfort at reasonable price.' },
        { brand: 'Viaterra', model: 'Grid MK3', price: '\u20B93,000-4,000', cert: 'CE', rating: 5, note: 'Full gauntlet protection. Popular among KTM and sport bike riders.' },
        { brand: 'Raida', model: 'AeroPrix / AirWave', price: '\u20B92,000-4,000', cert: 'Knox Protection', rating: 4, note: 'Knox-protected options at good price. AirWave great for hot weather.' }
    ],
    boots: [
        { brand: 'Axor', model: 'Slipstream Riding Boots', price: '\u20B94,000-6,000', cert: 'CE', rating: 4, note: 'Good ankle protection, comfort, and grip. Solid budget boots.', recommended: true },
        { brand: 'Korda', model: 'Tourmaster High/Mid', price: '\u20B95,000-8,000', cert: 'CE', rating: 5, note: '"Boots - Korda Tourmaster High/Mid, Cramster Flux." Durable and protective.', recommended: true },
        { brand: 'Solace', model: 'Riding Boots', price: '\u20B95,000-10,000', cert: 'CE', rating: 4, note: '"Get good quality boots from Amaroq/Korda/Solace/RE (9-10k)." Reliable choice.' },
        { brand: 'LS2', model: 'Adventure Boot', price: '\u20B912,000-15,000', cert: 'CE', rating: 5, note: 'Premium adventure boot. Great for touring — durable with excellent protection.' },
        { brand: 'Cramster', model: 'Flux Boots', price: '\u20B94,000-7,000', cert: 'CE', rating: 4, note: 'CE certified riding shoes/boots. Good balance of protection and walkability.' },
        { brand: 'Gadsyll', model: 'G-Star 11 Tourer', price: '\u20B96,000-10,000', cert: 'CE', rating: 4, note: 'Touring-specific boots with ankle protection and comfort for long rides.' }
    ],
    extras: [
        { brand: 'Motowear', model: 'Bionic Knee Guard', price: '\u20B92,000-4,000', cert: 'CE Level 2', rating: 5, note: 'Popular knee guard choice. Essential if not wearing riding pants.', recommended: true },
        { brand: 'Rynox', model: 'Base Layers (Top + Bottom)', price: '\u20B92,000-4,000', cert: '-', rating: 4, note: '"Rynox base layers top and bottom." Added comfort and protection under gear.' },
        { brand: 'Various', model: 'Phone Mount + Power Bank', price: '\u20B9500-2,000', cert: '-', rating: 4, note: 'Essential for navigation on long rides. Invest in a sturdy vibration-dampened mount.' }
    ]
};

const GEAR_WEBSITES = [
    { name: 'Bikegear.in', url: 'https://www.bikegear.in', category: 'Indian Store', description: 'High-quality helmets and riding gear including international brands like Evotech. "Ordered Evotech radiator guard and frame sliders. Well packed, arrived fine."', recommended: true },
    { name: 'Bikester Global', url: 'https://www.bikester.co.in', category: 'Indian Store', description: 'Wide range of biking gear and accessories. "Made a couple of purchases, experience has been good."', recommended: true },
    { name: 'Riders Junction', url: 'https://www.ridersjunction.com', category: 'Indian Store', description: 'Comprehensive store for riding gear — helmets, jackets, gloves, boots, and accessories.' },
    { name: 'Rynox Official', url: 'https://www.rfriders.com', category: 'Brand Store', description: 'Official Rynox gear store. One of India\'s most popular riding gear brands with CE-certified protection.' },
    { name: 'Viaterra', url: 'https://viaterragear.com', category: 'Brand Store', description: 'Premium Indian gear brand. Known for custom-fit jackets, Knox-protected gloves, and quality touring gear.', recommended: true },
    { name: 'Solace Gear', url: 'https://www.solacegear.com', category: 'Brand Store', description: 'Comfortable, safety-rated gear at reasonable prices. Underrated but excellent quality.' }
];

const GEAR_COMMUNITIES = [
    { name: 'r/indianbikes', url: 'https://www.reddit.com/r/indianbikes/', members: '329K weekly', description: 'India\'s biggest bike community. Gear reviews, recommendations, and riding discussions.' },
    { name: 'r/motorcyclegear', url: 'https://www.reddit.com/r/motorcyclegear/', members: '112K weekly', description: 'Global motorcycle gear community. Discuss and share gear for track and street.' },
    { name: 'r/bangalorebikes', url: 'https://www.reddit.com/r/bangalorebikes/', members: '8.3K weekly', description: 'Bangalore-specific biking community. Routes, photos, gear tips, and rider meetups.' },
    { name: 'r/india_cycling', url: 'https://www.reddit.com/r/india_cycling/', members: '20K weekly', description: 'Everything about cycling in India — gear, routes, and community events.' }
];

const BIKER_WEBSITES = [
    // Gear and Apparel
    { name: 'RevZilla', url: 'https://www.revzilla.com', category: 'Gear & Apparel', description: 'The go-to online motorcycle gear store. Huge selection, detailed video reviews for every product, excellent customer service and returns.', recommended: true },
    { name: 'Speedaddicts', url: 'https://www.speedaddicts.com', category: 'Gear & Apparel', description: 'Great alternative to RevZilla with competitive prices. Good experience reported by riders — reliable shipping and solid gear range.', recommended: true },
    { name: 'SportbikeTrackGear', url: 'https://www.sportbiketrackgear.com', category: 'Gear & Apparel', description: 'Specializes in sport and track riding gear. Another trusted RevZilla alternative with quality products and good service.', recommended: true },
    { name: 'Cycle Gear', url: 'https://www.cyclegear.com', category: 'Gear & Apparel', description: 'Major motorcycle gear retailer with both online and physical stores across the US. Wide range of helmets, jackets, boots and accessories.' },
    { name: 'Champion Helmets', url: 'https://www.championhelmets.com', category: 'Gear & Apparel', description: 'European helmet specialist with top brands like Shoei, Arai, AGV, and HJC. Great for premium helmet shopping.' },
    // Information and Reviews
    { name: 'Cycle World', url: 'https://www.cycleworld.com', category: 'News & Reviews', description: 'Old-style magazine feel with in-depth bike reviews, riding tips, and industry news. One of the most trusted names in motorcycle journalism.', recommended: true },
    { name: 'Motorcycle News (MCN)', url: 'https://www.motorcyclenews.com', category: 'News & Reviews', description: 'Comprehensive motorcycle news, reviews, and buying guides. Classic magazine-quality journalism covering everything from sportbikes to tourers.', recommended: true },
    // Community and Forums
    { name: 'r/motorcycles', url: 'https://www.reddit.com/r/motorcycles/', category: 'Community', description: 'Reddit\'s main motorcycle community. Great for asking questions, reading owner experiences, and discovering new bikes. Check bike-specific subreddits too.' },
    { name: 'r/indianbikes', url: 'https://www.reddit.com/r/indianbikes/', category: 'Community', description: 'India-specific motorcycle community on Reddit. News, reviews, discussions on bikes available in India, and rider meetups.' },
    { name: 'Yamaha Forum', url: 'https://www.yamahaforum.com', category: 'Community', description: 'Brand-specific forum for Yamaha owners. Ask questions and read what real owners have to say. Similar forums exist for most major brands.' },
    // Social
    { name: 'BikerPlanet', url: 'https://www.bikerplanet.com', category: 'Social & Dating', description: 'Dating and social platform specifically for motorcycle enthusiasts. Meet fellow riders who share your passion for the open road.' }
];

const YOUTUBE_CHANNELS = [
    // Community favorites (most mentioned/upvoted on r/indianbikes)
    { name: 'Anurag Salgaonkar', channel: '@AnuragSalgaonkar', category: 'Vlogs & Lifestyle', description: 'The GOAT of positive moto content. Amazing storytelling, cinematography, and genuine ride experiences. Inspired countless riders to get their first bike.', highlight: 'Community Favorite' },
    { name: 'Strell', channel: '@iamstrell', category: 'Reviews', description: 'Detailed long-term bike reviews — rides bikes for extended periods before reviewing. Great for making informed purchase decisions.', highlight: 'Best Reviews' },
    { name: 'Motorinc (Shumi)', channel: '@motorinc', category: 'Reviews & Commentary', description: 'Premium production quality with edgy, insightful commentary. Conversations go beyond specs into life wisdom. Severely underrated.', highlight: 'Best Production' },
    { name: 'Oggy F', channel: '@OggyF', category: 'Vlogs & Lifestyle', description: 'The OG motovlogger — been making content before motovlogging was a thing. Packed with goodness and fun ride content.', highlight: 'OG Creator' },
    { name: 'Toll Free Traveller', channel: '@TollFreeTraveller', category: 'Travel & Touring', description: 'Best storytelling in the moto space. Old-school soothing vibes. Must-watch: North East tour on Thunderbird 500.', highlight: 'Best Storytelling' },
    { name: 'BigBearBangalore', channel: '@bigbearbangalore', category: 'Reviews & Customs', description: 'Bangalore-based moto enthusiast and custom bike builder. Honest reviews with a fun personality.', highlight: 'Bangalore Icon' },
    { name: 'Sagar Sheldekar', channel: '@SagarSheldekarOfficial', category: 'Reviews', description: 'Puts tons of effort into beautifully crafted review videos. Unbiased and knowledgeable — a work of art.', highlight: 'Top Reviewer' },
    { name: 'Deep Ranjan Sachan', channel: '@deepranjansachan', category: 'Vlogs & Touring', description: 'One of the most humble riders. Authentic, happy vibes — no stunts, just pure feel-good moto vlogs and great tech reviews.', highlight: 'Most Humble' },
    { name: 'Bulu Pattnaik', channel: '@BuluBiker', category: 'Reviews & Touring', description: 'Old-school YouTuber still making good, informative content. Honest and reliable bike reviews and ride vlogs.', highlight: 'Veteran Creator' },
    { name: 'Falcon Riders', channel: '@FalconRiders', category: 'Travel & Touring', description: 'Pure bike riding and moto vlogging. Highly recommended if you\'re planning a Leh-Ladakh trip.', highlight: 'Ladakh Expert' },
    { name: 'Ajay Pandey', channel: '@ajaypandey', category: 'International Vlogs', description: 'Lives in Japan and makes motorcycle content — really fun to watch. Chill vibes with great cultural insights alongside riding.', highlight: 'Japan Rides' },
    { name: 'Wander Da', channel: '@WanderDa', category: 'Travel & Adventure', description: 'International motorcycle adventures including Mongolia and Russia. Out-of-syllabus adventures that inspire wanderlust.', highlight: 'Global Explorer' },
    { name: 'Kalakaar Moto Trails', channel: '@Kalakaar2', category: 'Shorts & Edits', description: 'Beautifully edited motorcycle shorts and trail videos. Nicely crafted visual content for quick inspiration.', highlight: 'Best Shorts' },
    { name: 'InfernoHrishi', channel: '@infernohrishi', category: 'Vlogs & Superbikes', description: 'Owns superbikes but makes genuine, down-to-earth vlogs. The kind of content newcomers to motorcycle culture should watch.', highlight: 'Superbike Vlogs' },
    { name: 'Abhinav Bhatt', channel: '@abhinavbhatt', category: 'DIY & Modifications', description: 'Very informative — loved his practical modification projects on Himalayan 440 and Xpulse 200. The OG of bike mods.', highlight: 'Mod Expert' },
    { name: 'Nitish Neo', channel: '@NitishNeo', category: 'Vlogs & Touring', description: 'Great moto vlogger making quality ride content and travel stories.', highlight: 'Rising Star' },
    { name: 'MotoZoomer', channel: '@MotoZoomer', category: 'Shorts & Tips', description: 'Riding tips and techniques in short-form content. Pretty underrated but consistently good quality.', highlight: 'Riding Tips' },
    { name: 'Biker Niladri', channel: '@BikerNiladri', category: 'Vlogs & Touring', description: 'Pure motorcycle touring content with genuine riding experiences across India.', highlight: 'Touring Pro' },
    { name: 'SpilTrez', channel: '@SpilTrez', category: 'Cinematic Vlogs', description: 'Cinematic motorcycle vlogs — once you watch his monsoon and Mahabaleshwar travel series, you\'ll be addicted. Chill and visually stunning.', highlight: 'Cinematic Style' },
    { name: 'NCR Motorcycles', channel: '@ncrmotorcycles', category: 'Reviews & Info', description: 'Informative motorcycle content from the NCR region with detailed analysis and riding content.', highlight: 'NCR Based' },
    { name: 'SR Motoworld', channel: '@srmotoworld', category: 'Technical Reviews', description: 'Goes deep into technicalities — talks about cons, cost cutting, and actual demerits unlike channels that only read spec sheets.', highlight: 'Most Honest' },
    { name: 'AJR7', channel: '@AJR7-motomystique', category: 'Hero Motorcycles', description: 'Makes content specifically on Hero motorcycles from a small town. Detailed reviews with great effort despite limited resources.', highlight: 'Hero Specialist' },
    { name: 'Baidik Chatterjee', channel: '@BaidikChatterjee', category: 'Couple Touring', description: 'Travels all over India on motorcycles with his wife. Great couple touring content (primarily Bengali with subtitles).', highlight: 'Couple Goals' },
    { name: 'Itchy Boots', channel: '@ItchyBoots', category: 'International Solo', description: 'Solo female rider from Netherlands riding across the world — started her journey from India on a Himalayan. Amazing African tour series.', highlight: 'Global Icon' }
];

const BIKE_EVENTS = [
    { name: 'India Bike Week 2025 (IBW 12)', date: '19-20 Dec 2025', location: 'Panchgani, Maharashtra', category: 'Festival', description: 'India\'s biggest motorcycle festival — 12th edition! Custom bike shows, live music, off-road trails, and the largest gathering of bikers in India. Join the IBW community on WhatsApp.', highlight: true, url: 'https://indiabikeweek.in/' },
    { name: 'Royal Enfield Motoverse 2025', date: 'Dec 2025', location: 'Goa', category: 'Festival', description: 'RE\'s flagship event featuring custom bike shows, curated rides through Goa, music acts, and the Motoverse experience.', highlight: true, url: 'https://www.royalenfield.com/in/en/motoverse/' },
    { name: 'Royal Enfield Gymkhana 2026', date: '24-25 Jan 2026', location: 'Meco Kartopia, Bangalore', category: 'Skill Event', description: 'Skill-based riding event with off-road school, drift school, and gymkhana courses. Test your technique on RE bikes. Open to all skill levels.', url: 'https://www.royalenfield.com/in/en/gymkhana/' },
    { name: 'Red Bull Moto Jam 2026', date: '1 Mar 2026', location: 'India Expo Centre, Greater Noida', category: 'Stunt Event', description: 'India\'s biggest multi-discipline motorsports festival! F1 car demo by Arvid Lindblad, world-class drift & stunt riders Abdo Feghali and Arūnas Gibieža. Electrifying live action.', highlight: true, url: 'https://www.redbull.com/in-en/events/red-bull-moto-jam' },
    { name: 'BikerSENA Women\'s Day Ride', date: '8 Mar 2026', location: 'Bangalore', category: 'Community Ride', description: 'Special Women\'s Day group ride celebrating women riders. Open to all women bikers in Bangalore.' },
    { name: 'KTM Adventure Trails', date: 'Year-round (scheduled)', location: 'Multiple cities, India', category: 'Adventure Ride', description: 'KTM Pro Experience adventure trails — guided off-road and trail rides across India on KTM Adventure bikes. Check KTM India for upcoming dates.', url: 'https://www.ktmindia.com/pro-experience/adventure/trails' },
    { name: 'India International Bike Show - Gurugram', date: '1-4 May 2026', location: 'HUDA Grounds, Sector 29, Gurugram', category: 'Expo', description: 'Major motorcycle expo showcasing new models, aftermarket parts, gear, and industry innovations.', url: 'https://iitexpo.com/event/bike-show/' },
    { name: 'India International Bike Show - Bengaluru', date: '14-16 Aug 2026', location: 'KTPO, Whitefield, Bengaluru', category: 'Expo', description: 'South India edition of the bike show. New launches, test rides, gear stalls, and rider meetups.', url: 'https://iitexpo.com/event/bike-show/' },
    { name: 'India International Bike Show - Navi Mumbai', date: '2-4 Oct 2026', location: 'CIDCO Exhibition Centre, Navi Mumbai', category: 'Expo', description: 'West India edition featuring the latest motorcycles, custom builds, and riding gear exhibitions.', url: 'https://iitexpo.com/event/bike-show/' },
    { name: 'India International Bike Show - Chandigarh', date: '4-7 Dec 2026', location: 'Exhibition Ground, Sector 34, Chandigarh', category: 'Expo', description: 'North India edition. Perfect stop before a Ladakh or Spiti trip planning season.', url: 'https://iitexpo.com/event/bike-show/' },
    { name: 'Hero XClan Rides & Community Events', date: 'Year-round', location: 'Multiple cities, India', category: 'Community Ride', description: 'Hero MotoCorp XClan community rides — adventure, tarmac, expedition, and off-road events. Ride Xpulse, Mavrick 440, Karizma XMR across India.', url: 'https://www.heromotocorp.com/en-in/rides-and-community-events.html' },
    { name: 'IBW Chai Pakoda Rides', date: 'Year-round (weekends)', location: 'Lucknow, Chandigarh & more', category: 'Community Ride', description: 'Frequent regional weekend rides organized by India Bike Week across Indian cities. Casual, fun, and great for meeting local riders.', url: 'https://indiabikeweek.in/' },
    { name: 'TVS Supercross (INSC)', date: '2025-2026 season', location: 'Multiple cities', category: 'Racing', description: 'Indian National Supercross Championship organized by TVS Racing. Adrenaline-packed off-road racing action.' },
    { name: 'TVS Rally (INRC)', date: '2025-2026 season', location: 'Multiple cities', category: 'Racing', description: 'Indian National Rally Championship. Multi-terrain rally stages across India.' },
    { name: 'TVS Motorcycle Racing (INMRC)', date: '2025-2026 season', location: 'Multiple circuits', category: 'Racing', description: 'Indian National Motorcycle Racing Championship. Track racing at MMRT Chennai and other circuits.' }
];

const SAFETY_TIPS = [
    { title: 'Pre-Ride Check', icon: '\u{1F527}', tips: ['Check tires & pressure', 'Test brakes', 'Verify lights', 'Check mirrors', 'Fill fuel', 'Inspect chain'] },
    { title: 'Traffic Safety', icon: '\u{1F6A6}', tips: ['Assume unpredictability', 'Use indicators early', 'Maintain distance', 'Headlight always on', 'Lane discipline', 'Watch for animals'] },
    { title: 'Weather Awareness', icon: '\u{1F326}\uFE0F', tips: ['Rain: slow down', 'Heat: hydrate', 'Cold: layer up', 'Fog: full lights', 'Wind: control', 'Night: caution'] },
    { title: 'Monsoon Riding', icon: '\u{1F327}\uFE0F', tips: ['Drop tire pressure 1-2 psi below normal', 'Carry waterproof gear over riding gear', 'No speeding — brake gently', 'Headlights on in rain & fog', 'Watch for landslides on ghat roads', 'Avoid river crossings if water is high'] },
    { title: 'Mountain Pass Safety', icon: '\u{1F3D4}\uFE0F', tips: ['Check brake fluid before high passes', 'Acclimatize above 10,000 ft', 'Carry extra warm layers', 'Watch for black ice early morning', 'Horn on blind curves', 'Carry emergency medicines (Diamox)'] },
    { title: 'Long Route Essentials', icon: '\u{1F9F3}', tips: ['Start early (6 AM) for golden hour', 'Tank full — fuel scarce on some NHs', 'Phone mount + power bank', 'Carry basic tool kit & puncture kit', 'Plan fuel stops every 150 km', 'Share live location with family'] }
];

const MAINTENANCE_TIPS = [
    { title: 'Monthly', icon: '\u{1F4C5}', tasks: ['Check tires', 'Inspect brakes', 'Check fluids', 'Test lights', 'Check battery'] },
    { title: 'Every 5000 km', icon: '\u2699\uFE0F', tasks: ['Oil change', 'Chain care', 'Battery check', 'Brake fluid', 'Tire check'] },
    { title: 'Every 10000 km', icon: '\u{1F529}', tasks: ['Full oil service', 'Air filter', 'Chain replace', 'Suspension check', 'Brake inspection'] }
];

const COMMUNITY_STORIES = [
    { title: 'Delhi to Ladakh in 7 Days', author: 'RiderRaj', excerpt: 'An unforgettable journey through the highest passes. We crossed Rohtang, Baralacha La, and finally Khardung La. The views were breathtaking!', likes: 234, terrain: 'Mountain' },
    { title: 'Coastal Karnataka Bliss', author: 'BikerPreeti', excerpt: 'Rode along the Western Ghats from Bangalore to Gokarna. Lush green forests, waterfalls, and pristine beaches made this trip magical.', likes: 189, terrain: 'Scenic Route' },
    { title: 'Rajasthan Desert Storm', author: 'SandRider', excerpt: 'A week-long ride through Jaipur, Jodhpur, Jaisalmer and Udaipur. The Thar Desert at sunset was the highlight of my biking life.', likes: 312, terrain: 'Highway' },
    { title: 'Northeast Explorer', author: 'MistyTrails', excerpt: 'Guwahati to Tawang via Sela Pass. The monasteries, mountain views, and warm hospitality of the locals made every kilometre worth it.', likes: 156, terrain: 'Mountain' },
    { title: 'Bangalore to Hampi Weekend', author: 'TempleRider', excerpt: 'A 350 km ride to the UNESCO ruins of Vijayanagara. Boulder-strewn landscape, Stone Chariot, Virupaksha Temple — pure history on two wheels.', likes: 203, terrain: 'Highway' },
    { title: 'Western Ghats Monsoon Magic', author: 'RainChaser', excerpt: 'Munich to Kodaikanal through the ghats in pouring rain. Waterfalls everywhere, misty cliff roads, and Mapro Garden pit stop at Panchgani. Joyful fear!', likes: 278, terrain: 'Mountain' },
    { title: 'Kerala Backwaters to Hills', author: 'GodCountryRider', excerpt: 'Kochi to Munnar through tea estates, then down to Thekkady for Periyar Tiger Reserve. 36 hairpin bends and elephants by the road. Kerala is paradise.', likes: 245, terrain: 'Scenic Route' },
    { title: 'Goa\'s Hidden Routes', author: 'CoastalDrifter', excerpt: 'Skipped the main beaches and explored Divar Island, Tambdi Surla waterfall ghat route, and Agonda-Palolem cliff roads. The real Goa is off the beaten path.', likes: 167, terrain: 'Scenic Route' },
    { title: 'Gujarat\'s White Desert', author: 'KutchExplorer', excerpt: 'Bhuj to Rann of Kutch during Rann Utsav — the white salt flats stretching to the horizon under full moon. Surreal. Also hit Dholavira and Mandvi beach.', likes: 198, terrain: 'Highway' },
    { title: 'Sikkim-Arunachal Loop', author: 'HillHunter', excerpt: 'Siliguri to Gangtok, Nathula Pass at 14,140 ft, then Tezpur to Tawang via Bomdila. Snow, monasteries, and the warmest momos at roadside shacks.', likes: 321, terrain: 'Mountain' }
];

// ============= CURATED ROUTES (from blog research) =============

const CURATED_ROUTES = [
    // Bangalore hub routes
    { from: 'Bangalore', to: 'Nandi Hills', distance: 61, duration: '1.5 hrs', difficulty: 'Easy', region: 'south', bestTime: 'Year-round', highlights: 'Tipu Sultan Fort, Nandeeshwara Temple, sunrise viewpoint', route: 'Bangalore-Yelahanka-Chikkajalaa-Nandi Hills' },
    { from: 'Bangalore', to: 'Coorg', distance: 267, duration: '5.5 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Aug-Mar', highlights: 'Abbey Falls, Pushpagiri Hills, coffee plantations, Iruppu Falls', route: 'Bangalore-Ramanagara-Mandya-Kushalnagara-Madikeri' },
    { from: 'Bangalore', to: 'Ooty', distance: 280, duration: '7.5 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Oct-Jun', highlights: 'Avalanche Lake, Doddabetta Peak, tea gardens, 36 hairpin bends', route: 'Bangalore-Ramanagara-Mysore-Bandipur-Masinagudi-Ooty' },
    { from: 'Bangalore', to: 'Mysore', distance: 143, duration: '3 hrs', difficulty: 'Easy', region: 'south', bestTime: 'Jul-Feb', highlights: 'Mysore Palace, Chamundi Hills, Brindavan Gardens, Zoo', route: 'Bangalore-Bidadi-Ramanagara-Channapatna-Mandya-Mysore' },
    { from: 'Bangalore', to: 'Hampi', distance: 350, duration: '6.5 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Oct-Mar', highlights: 'Stone Chariot, Virupaksha Temple, boulder landscape, UNESCO site', route: 'Bangalore-Tumakuru-Chitradurga-Kudligi-Hampi' },
    { from: 'Bangalore', to: 'Gokarna', distance: 484, duration: '9.5 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Sep-Dec', highlights: 'Om Beach, Paradise Beach, Halfmoon Beach, water sports', route: 'Bangalore-Tumkur Highway-Davanagere-Haveri-Hubli-Gokarna' },
    { from: 'Bangalore', to: 'Chikmagalur', distance: 243, duration: '4.5 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Sep-Feb', highlights: 'Mullayanagiri Peak, Coffee Museum, Hebbe Falls, off-road biking', route: 'Bangalore-Yediyur-Hassan-Belur-Chikmagalur' },
    { from: 'Bangalore', to: 'Pondicherry', distance: 310, duration: '6.5 hrs', difficulty: 'Easy', region: 'south', bestTime: 'Oct-Mar', highlights: 'French Quarter, Promenade Beach, Auroville, seafood, colonial architecture', route: 'Bangalore-Hosur-Krishnagiri-Tiruvannamalai-Pondicherry' },
    { from: 'Bangalore', to: 'Wayanad', distance: 277, duration: '5.5 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Oct-May', highlights: 'Chembra Peak heart-shaped lake, Edakkal Caves, Soochippara Falls', route: 'Bangalore-Mysore-Bandipur-Wayanad' },
    { from: 'Bangalore', to: 'Goa', distance: 561, duration: '11 hrs', difficulty: 'Long', region: 'south', bestTime: 'Nov-Feb', highlights: 'Chapora Fort, Arambol Beach, Anmod Ghat, Goa\'s Fenny', route: 'Bangalore-Tumkur-Chitradurga-Sirsi-Ankola-Karwar-Panaji' },
    { from: 'Bangalore', to: 'Kodaikanal', distance: 466, duration: '9 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Jan-Mar', highlights: 'Coaker\'s Walk, Pillar Rocks, star-shaped lake, Kodai chocolate', route: 'Bangalore-Krishnagiri-Salem-Dindigul-Kodaikanal' },
    { from: 'Bangalore', to: 'Dandeli', distance: 473, duration: '9.5 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Oct-Feb', highlights: 'White water rafting, Syntheri Rocks, Kali River, wildlife', route: 'Bangalore-Shimoga Road-Tumkur-Kalghatgi-Dandeli' },
    { from: 'Bangalore', to: 'Gandikota', distance: 283, duration: '6 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Sep-Feb', highlights: 'Grand Canyon of India, Gandikota Fort, Belum Caves, Penna River', route: 'Bangalore-Nandi Hills-Bagepalli-Pullivendula-Gandikota' },
    // Kerala routes
    { from: 'Kochi', to: 'Munnar', distance: 122, duration: '4 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Sep-May', highlights: 'Tea gardens, Mattupetty Dam, Eravikulam NP, 36 hairpin turns', route: 'Kochi-Kothamangalam-Munnar' },
    { from: 'Munnar', to: 'Thekkady', distance: 92, duration: '3 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Sep-May', highlights: 'Periyar Tiger Reserve, boating, elephants, spice plantations', route: 'Munnar-Bodimettu-Kumily-Thekkady' },
    { from: 'Munnar', to: 'Kodaikanal', distance: 168, duration: '5 hrs', difficulty: 'Hard', region: 'south', bestTime: 'Oct-Mar', highlights: 'Kodai Ghat twists, tea forest start, pine forests, challenging ghats', route: 'Munnar-Suryanelli-Pariyakulam-Kodai Ghat road-Kodaikanal' },
    { from: 'Kottayam', to: 'Alleppey', distance: 47, duration: '1.5 hrs', difficulty: 'Easy', region: 'south', bestTime: 'Nov-Feb', highlights: 'Venice of the East, houseboats, paddy fields, Vembanad Lake', route: 'Kottayam-Changanassery-Paravur-Alleppey' },
    // Western Ghats monsoon routes
    { from: 'Mumbai', to: 'Mahabaleshwar', distance: 261, duration: '5.5 hrs', difficulty: 'Moderate', region: 'west', bestTime: 'Jun-Sep (monsoon)', highlights: 'Pune Expressway, Mapro Garden, Venna Lake, 30+ viewpoints, strawberries', route: 'Mumbai-Pune Expressway-NH4/48-Panchgani-Mahabaleshwar' },
    { from: 'Pune', to: 'Malshej Ghat', distance: 194, duration: '4.5 hrs', difficulty: 'Moderate', region: 'west', bestTime: 'Jun-Sep (monsoon)', highlights: 'Lonavala, Lohagad Fort, waterfalls, flamingos, Harishchandragad Fort', route: 'Pune-Lonavala-Karjat-Murbad Road-Mhasa-Malshej Ghat' },
    { from: 'Wayanad', to: 'Coorg (Madikeri)', distance: 125, duration: '3.5 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Jun-Sep (monsoon)', highlights: 'Coffee plantations, Abbey Falls, Irupu Falls, Raja\'s Seat sunset, Dubare Elephant Camp', route: 'Wayanad-Ponnampet-Gonikoppal-Madikeri' },
    // Goa scenic routes
    { from: 'Goa (Sinquerim)', to: 'Baga Beach', distance: 12, duration: '30 min', difficulty: 'Easy', region: 'west', bestTime: 'Nov-Feb', highlights: 'Beach cafés, palm-lined roads, sunrise views, coastal belt', route: 'Sinquerim-Candolim-Calangute-Baga' },
    { from: 'Goa (Agonda)', to: 'Galgibaga', distance: 20, duration: '45 min', difficulty: 'Easy', region: 'west', bestTime: 'Nov-Feb', highlights: 'Cliff curves, hidden cafés, less-crowded beaches, sunrise/sunset', route: 'Agonda-Palolem-Patnem-Galgibaga' },
    { from: 'Goa (Mollem)', to: 'Tambdi Surla', distance: 25, duration: '50 min', difficulty: 'Moderate', region: 'west', bestTime: 'Oct-Mar', highlights: 'Forest ghat roads, waterfall trail, wildlife sanctuary, cooler climate', route: 'Mollem-Tambdi Surla Waterfall (Ghat route)' },
    // Northeast routes
    { from: 'Gangtok', to: 'Nathula Pass', distance: 58, duration: '2 hrs', difficulty: 'Moderate', region: 'northeast', bestTime: 'May-Oct', highlights: 'Tsomgo Lake, Indo-China border, snow-capped peaks, prayer flags', route: 'Gangtok-Lake Tsomgo-Nathula Pass' },
    { from: 'Tezpur', to: 'Tawang', distance: 325, duration: '10 hrs', difficulty: 'Hard', region: 'northeast', bestTime: 'Mar-Jun', highlights: 'Tawang Monastery, Sela Pass, Madhuri Lake, Bomdila views', route: 'Tezpur-Bhalukpong-Bomdila-Tawang' },
    { from: 'Guwahati', to: 'Cherrapunji', distance: 145, duration: '4 hrs', difficulty: 'Moderate', region: 'northeast', bestTime: 'Oct-Feb', highlights: 'Nohkalikai Falls, Double Decker Living Root Bridge, Mawsmai Cave', route: 'Guwahati-Byrnihat-Shillong-Cherrapunji' },
    { from: 'Kalimpong', to: 'Gangtok (via Zuluk)', distance: 191, duration: '7 hrs', difficulty: 'Hard', region: 'northeast', bestTime: 'Mar-Jun', highlights: 'Thambi Viewpoint, 32 hairpin bends, Kanchenjunga views, Silk Route', route: 'Kalimpong-Mankhim-Zuluk-Nathang-Gangtok' },
    { from: 'Siliguri', to: 'Gangtok', distance: 111, duration: '4 hrs', difficulty: 'Moderate', region: 'northeast', bestTime: 'Mar-Jun', highlights: 'Teesta River rafting, Rumtek Monastery, tea estates', route: 'Siliguri-Kalimpong-Rangpo-Gangtok' },
    // Rajasthan routes
    { from: 'Jaipur', to: 'Udaipur', distance: 395, duration: '7 hrs', difficulty: 'Moderate', region: 'rajasthan', bestTime: 'Oct-Mar', highlights: 'Aravalli ranges, Lake Pichola, City Palace, Nathdwara temple', route: 'Jaipur-Ajmer-Beawar-Udaipur via NH48' },
    { from: 'Jodhpur', to: 'Jaisalmer', distance: 285, duration: '5 hrs', difficulty: 'Easy', region: 'rajasthan', bestTime: 'Oct-Mar', highlights: 'Thar Desert, Sam Sand Dunes, Golden Fort, camel safari', route: 'Jodhpur-Pokhran-Jaisalmer via NH15' },
    // Ahmedabad routes (use OSRM dynamically for any destination)
    { from: 'Ahmedabad', to: 'Rann of Kutch', distance: 400, duration: '7 hrs', difficulty: 'Moderate', region: 'west', bestTime: 'Nov-Feb', highlights: 'White salt desert, Rann Utsav, Kalo Dungar, surreal moonscape', route: 'Ahmedabad-Bhachau-Bhuj-Rann of Kutch' },
    { from: 'Ahmedabad', to: 'Diu', distance: 370, duration: '7 hrs', difficulty: 'Easy', region: 'west', bestTime: 'Nov-Feb', highlights: 'Naida Caves, Ghogla Beach, Portuguese architecture, Diu Fort', route: 'Ahmedabad-Bhavnagar-Una-Diu' },
    { from: 'Ahmedabad', to: 'Somnath', distance: 410, duration: '7 hrs', difficulty: 'Easy', region: 'west', bestTime: 'Year-round', highlights: 'Somnath Temple, Gita Mandir, Arabian Sea coast', route: 'Ahmedabad-Rajkot-Junagadh-Somnath' },
    // South India shorter routes
    { from: 'Chennai', to: 'Pondicherry', distance: 151, duration: '3.5 hrs', difficulty: 'Easy', region: 'south', bestTime: 'Nov-Feb', highlights: 'Mahabalipuram stop, East Coast Road, Promenade Beach, Auroville', route: 'Chennai-Mahabalipuram-Pondicherry via ECR' },
    { from: 'Goa', to: 'Gokarna', distance: 132, duration: '3 hrs', difficulty: 'Easy', region: 'south', bestTime: 'Oct-Mar', highlights: 'Om Beach, Mahabaleshwar Temple, Half Moon Beach, coastal scenery', route: 'Goa-Karwar-Ankola-Gokarna' },
    { from: 'Ooty', to: 'Coonoor', distance: 19, duration: '40 min', difficulty: 'Easy', region: 'south', bestTime: 'Oct-Mar', highlights: 'Sim\'s Park, Lamb\'s Rock, tea estates, Nilgiri Railway views', route: 'Ooty-Jagathala-Aval Hill-Coonoor' },
    { from: 'Valparai', to: 'Vazhachal', distance: 71, duration: '2.5 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Oct-Feb', highlights: 'Athirapally Falls, Nirar Dam, dense forests, Western Ghats', route: 'Valparai-Sholayar Dam-Vazhachal-Athirapally' },
    // Himalayan routes
    { from: 'Manali', to: 'Leh', distance: 479, duration: '2 days', difficulty: 'Hard', region: 'himalayas', bestTime: 'Jun-Sep', highlights: 'Rohtang Pass, Baralacha La, Tanglang La, Khardung La, 5 passes', route: 'Manali-Rohtang-Keylong-Sarchu-Leh' },
    { from: 'Delhi', to: 'Rishikesh', distance: 240, duration: '5.5 hrs', difficulty: 'Easy', region: 'himalayas', bestTime: 'Year-round', highlights: 'Ganges ghats, Laxman Jhula, yoga ashrams, white water rafting', route: 'Delhi-Meerut-Haridwar-Rishikesh via NH58' },
    { from: 'Bangalore', to: 'Lepakshi', distance: 123, duration: '2.5 hrs', difficulty: 'Easy', region: 'south', bestTime: 'Year-round', highlights: 'Hanging pillar, Nandi monolith, Vijayanagara architecture, Jatayu Park', route: 'Bangalore-Hebbal-Yelahanka-Hindupur-Lepakshi' },
    // Ecstatic India Tours routes
    { from: 'Shimla', to: 'Manali (via Spiti)', distance: 685, duration: '3-4 days', difficulty: 'Hard', region: 'himalayas', bestTime: 'Jun-Sep', highlights: 'Chitkul (last Indian village), Kinnaur, Kaza monasteries, Tabo caves, Kunzum Pass', route: 'Shimla-Sarhan-Sangla-Chitkul-Recong Peo-Kalpa-Kaza-Tabo-Keylong-Manali' },
    { from: 'Manali', to: 'Srinagar (via Ladakh)', distance: 1100, duration: '6-7 days', difficulty: 'Hard', region: 'himalayas', bestTime: 'Jun-Sep', highlights: 'Rohtang La, Sarchu, Tanglang La, Leh, Khardung La, Pangong Tso, Lamayuru, Kargil, Zoji La', route: 'Manali-Rohtang La-Darcha-Sarchu-Upshi-Leh-Lamayuru-Kargil-Drass-Zoji La-Srinagar-Chandigarh' },
    { from: 'Salem', to: 'Kolli Hills', distance: 72, duration: '2.5 hrs', difficulty: 'Moderate', region: 'south', bestTime: 'Oct-Mar', highlights: '70 continuous hairpin bends, Eastern Ghats, Agaya Gangai waterfall, herbal farms', route: 'Salem-Aattur-Namakal Road-Kolli Hills (70 hairpin bends)' },
    { from: 'Mumbai', to: 'Goa', distance: 590, duration: '11 hrs', difficulty: 'Long', region: 'west', bestTime: 'Oct-Feb', highlights: 'NH17 coastal highway, Konkan coast, Ratnagiri, Ganapatipule, beach stops', route: 'Mumbai-Mahad-Chiplun-Ratnagiri-Malwan-Mapusa-Panaji via NH17' },
    { from: 'Jaipur', to: 'Jaisalmer', distance: 558, duration: '9 hrs', difficulty: 'Moderate', region: 'rajasthan', bestTime: 'Oct-Mar', highlights: 'Nagaur Fort, Mehrangarh Fort (Jodhpur), Thar Desert, Golden Fort, Sam Sand Dunes', route: 'Jaipur-Nagaur-Jodhpur-Ramdevra-Jaisalmer' },
    { from: 'Siliguri', to: 'Yuksom (via Darjeeling-Sikkim)', distance: 280, duration: '2 days', difficulty: 'Hard', region: 'northeast', bestTime: 'Mar-May, Oct-Nov', highlights: 'Darjeeling tea estates, Tiger Hill sunrise, Kalimpong, Gangtok, Pelling monastery, Kanchenjunga views', route: 'Siliguri-Darjeeling-Kalimpong-Gangtok-Pelling-Yuksom' },
    { from: 'Shillong', to: 'East Khasi Hills', distance: 60, duration: '2 hrs', difficulty: 'Moderate', region: 'northeast', bestTime: 'Oct-Mar', highlights: 'Living Root Bridges, sacred groves, waterfalls, Khasi tribal culture', route: 'Shillong-Mawlynnong-Dawki-East Khasi Hills' },
    { from: 'Delhi', to: 'Ranthambore', distance: 392, duration: '6 hrs', difficulty: 'Easy', region: 'rajasthan', bestTime: 'Oct-Mar', highlights: 'Ranthambore Tiger Reserve, Ranthambore Fort, Alwar stopover', route: 'Delhi-Dausa-Sawai Madhopur-Ranthambore via NH48' },
    { from: 'Delhi', to: 'Nainital (via Corbett)', distance: 310, duration: '7 hrs', difficulty: 'Moderate', region: 'himalayas', bestTime: 'Oct-Jun', highlights: 'Jim Corbett National Park, Naini Lake, Naina Devi Temple, Tiffin Top, tiger safari', route: 'Delhi-Moradabad-Ramnagar-Jim Corbett NP-Bhimtal-Nainital' }
];

// ============= PAGE NAVIGATION =============

function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    // Show selected page
    const page = document.getElementById(pageId + '-page');
    if (page) {
        page.classList.add('active');
        window.scrollTo(0, 0);
    }
    // Update nav highlight
    document.querySelectorAll('#nav-buttons .nav-btn').forEach(btn => {
        btn.classList.remove('active-tab');
        if (btn.getAttribute('onclick') === "showPage('" + pageId + "')") {
            btn.classList.add('active-tab');
        }
    });
    // Load content
    const loaders = { dashboard: loadDashboard, photos: loadPhotos, gear: loadGearGuide, tips: loadTips, planner: loadPlanner, youtubers: loadYoutubers, events: loadEvents };
    if (loaders[pageId]) loaders[pageId]();
}

// ============= DASHBOARD =============

const DASHBOARD_DESTINATIONS_PAGE_SIZE = 18;
let dashboardDestinationsVisibleCount = DASHBOARD_DESTINATIONS_PAGE_SIZE;
let cachedCityRouteHints = null;

function getCachedCityRouteHints() {
    if (cachedCityRouteHints) return cachedCityRouteHints;

    cachedCityRouteHints = {};
    CURATED_ROUTES.forEach(route => {
        if (!cachedCityRouteHints[route.from]) cachedCityRouteHints[route.from] = route.route;
        if (!cachedCityRouteHints[route.to]) cachedCityRouteHints[route.to] = route.route;
    });

    return cachedCityRouteHints;
}

function renderPopularDestinations() {
    const citiesDiv = document.getElementById('cities-container');
    if (!citiesDiv) return;

    const routeHints = getCachedCityRouteHints();
    const visibleCities = POPULAR_DESTINATIONS.slice(0, dashboardDestinationsVisibleCount);
    const getCityBadge = (cityName) => cityName ? cityName.charAt(0).toUpperCase() : 'R';
    const getCityRouteHint = (cityName) => routeHints[cityName] || 'Use trip planner to discover routes from this destination';

    citiesDiv.innerHTML = visibleCities.map(city => `
        <div class="dark-card overflow-hidden card-hover cursor-pointer" onclick="getCityWeather('${city.city}', ${city.lat}, ${city.lon})">
            <div class="h-28 flex items-center justify-center text-5xl font-black text-white" style="background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);">${getCityBadge(city.city)}</div>
            <div class="p-5">
                <h3 class="text-xl font-bold mb-1 text-white">${city.city}</h3>
                <p class="text-gray-400 text-sm mb-2">${city.description}</p>
                <p class="text-xs text-gray-500 line-clamp-2">${getCityRouteHint(city.city)}</p>
                <button onclick="event.stopPropagation(); showPage('planner'); setTimeout(function(){ populatePlannerFrom('${city.city}'); }, 50);" class="mt-4 w-full bg-red-600 text-white py-2 rounded-lg font-semibold hover:bg-red-700 transition-colors text-sm">Plan Trip &rarr;</button>
            </div>
        </div>
    `).join('');

    const existingLoadMore = document.getElementById('popular-destinations-load-more');
    if (existingLoadMore) existingLoadMore.remove();

    if (dashboardDestinationsVisibleCount < POPULAR_DESTINATIONS.length) {
        citiesDiv.insertAdjacentHTML('afterend', `
            <div id="popular-destinations-load-more" class="mt-6 text-center">
                <button onclick="loadMoreDestinations()" class="bg-gray-800 text-white px-6 py-3 rounded-lg font-semibold hover:bg-red-600 transition-colors">
                    Load More Destinations (${POPULAR_DESTINATIONS.length - dashboardDestinationsVisibleCount} remaining)
                </button>
            </div>
        `);
    }
}

function loadMoreDestinations() {
    dashboardDestinationsVisibleCount = Math.min(
        dashboardDestinationsVisibleCount + DASHBOARD_DESTINATIONS_PAGE_SIZE,
        POPULAR_DESTINATIONS.length
    );
    renderPopularDestinations();
}

function loadDashboard() {
    const statsDiv = document.getElementById('stats-container');
    if (statsDiv) {
        statsDiv.innerHTML = `
            <div class="stat-card"><p class="stat-number">${POPULAR_DESTINATIONS.length}</p><p class="text-gray-400 text-sm mt-1">Destinations</p></div>
            <div class="stat-card"><p class="stat-number">${CURATED_ROUTES.length}</p><p class="text-gray-400 text-sm mt-1">Curated Routes</p></div>
            <div class="stat-card"><p class="stat-number">${PHOTO_LOCATIONS.length}</p><p class="text-gray-400 text-sm mt-1">Photo Spots</p></div>
            <div class="stat-card"><p class="stat-number">${YOUTUBE_CHANNELS.length}</p><p class="text-gray-400 text-sm mt-1">YouTubers</p></div>
        `;
    }
    const citiesDiv = document.getElementById('cities-container');
    if (citiesDiv) {
        dashboardDestinationsVisibleCount = DASHBOARD_DESTINATIONS_PAGE_SIZE;
        renderPopularDestinations();
    }
    // Curated routes section
    const routesDiv = document.getElementById('routes-container');
    if (routesDiv) {
        filterRoutes('all');
    }
}

function filterRoutes(region) {
    const routesDiv = document.getElementById('routes-container');
    if (!routesDiv) return;
    const filtered = region === 'all' ? CURATED_ROUTES : CURATED_ROUTES.filter(r => r.region === region);
    routesDiv.innerHTML = filtered.map(r => `
        <div class="dark-card p-5 card-hover">
            <div class="flex justify-between items-start mb-3">
                <h4 class="font-bold text-base text-white">${r.from} \u2192 ${r.to}</h4>
                <span class="px-2 py-1 text-xs rounded-full font-bold ${r.difficulty === 'Easy' ? 'bg-green-900 text-green-400' : r.difficulty === 'Moderate' ? 'bg-yellow-900 text-yellow-400' : r.difficulty === 'Hard' ? 'bg-red-900 text-red-400' : 'bg-blue-900 text-blue-400'}">${r.difficulty}</span>
            </div>
            <div class="grid grid-cols-2 gap-2 text-sm mb-3">
                <p class="text-gray-300"><i class="fas fa-road text-red-500"></i> ${r.distance} km</p>
                <p class="text-gray-300"><i class="fas fa-clock text-red-500"></i> ${r.duration}</p>
            </div>
            <p class="text-xs text-gray-500 mb-2"><strong class="text-gray-400">Route:</strong> ${r.route}</p>
            <p class="text-xs text-gray-400 mb-2"><strong>Highlights:</strong> ${r.highlights}</p>
            <p class="text-xs text-red-400"><i class="fas fa-calendar-alt"></i> Best: ${r.bestTime}</p>
        </div>
    `).join('');
    // Update filter button styles
    document.querySelectorAll('#route-filters .filter-btn').forEach(btn => {
        const isActive = btn.getAttribute('onclick') === "filterRoutes('" + region + "')";
        btn.className = 'filter-btn px-4 py-2 rounded-full ' + (isActive ? 'bg-red-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-red-600 hover:text-white');
    });
}

// ============= TRIP PLANNER =============

function loadPlanner() {
    const datalist = document.getElementById('cities-list');
    if (datalist && !datalist.children.length) {
        // Include both POPULAR_DESTINATIONS and unique cities from CURATED_ROUTES
        const allCities = new Set(POPULAR_DESTINATIONS.map(d => d.city));
        CURATED_ROUTES.forEach(r => { allCities.add(r.from); allCities.add(r.to); });
        datalist.innerHTML = Array.from(allCities).sort().map(c => '<option value="' + c + '">').join('');
    }
}

function populatePlannerFrom(city) {
    const fromInput = document.getElementById('from-city');
    if (fromInput) {
        fromInput.value = city;
        fromInput.focus();
    }
    loadPlanner();
}

function calcDistance(from, to) {
    const R = 6371;
    const dLat = (to.lat - from.lat) * Math.PI / 180;
    const dLon = (to.lon - from.lon) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(from.lat * Math.PI / 180) * Math.cos(to.lat * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 1.3);
}

async function getOSRMRoute(fromLon, fromLat, toLon, toLat) {
    try {
        // Proxied — validates India-bounds server-side and limits call rate
        const res = await fetch(`${API_BASE}/osrm-route`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(SESSION_TOKEN ? { 'X-Session-Token': SESSION_TOKEN } : {})
            },
            body: JSON.stringify({ from_lon: fromLon, from_lat: fromLat, to_lon: toLon, to_lat: toLat })
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (data.code === 'Ok' && data.routes && data.routes.length) {
            const route = data.routes[0];
            return {
                distance: Math.round(route.distance / 1000), // meters to km
                duration: route.duration, // seconds
                geometry: route.geometry || null
            };
        }
    } catch (e) { console.warn('OSRM fetch failed:', e); }
    return null;
}

function formatDuration(seconds) {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.round((seconds % 3600) / 60);
    if (hrs === 0) return mins + ' min';
    if (mins === 0) return hrs + ' hrs';
    return hrs + ' hrs ' + mins + ' min';
}

function getTrafficPrediction() {
    const now = new Date();
    const hour = now.getHours();
    const dayOfWeek = now.getDay(); // 0=Sunday, 6=Saturday
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    if (isWeekend) {
        // Weekend traffic patterns
        if (hour >= 8 && hour <= 11) return { status: 'Moderate', color: 'text-yellow-600', advice: 'Weekend morning (8-11 AM) - leisure travel peak, moderate traffic' };
        if (hour >= 18 && hour <= 21) return { status: 'Moderate', color: 'text-yellow-600', advice: 'Weekend evening (6-9 PM) - return home rush, moderate traffic' };
        if (hour >= 11 && hour <= 18) return { status: 'Heavy', color: 'text-red-600', advice: 'Weekend afternoon (11 AM-6 PM) - getaway peak, heavy traffic' };
        return { status: 'Light', color: 'text-green-600', advice: 'Weekend late night/early morning - light traffic, great riding' };
    } else {
        // Weekday traffic patterns
        if (hour >= 6 && hour <= 9) return { status: 'Heavy', color: 'text-red-600', advice: 'Morning rush (6-9 AM) - peak commute, avoid city routes' };
        if (hour >= 9 && hour <= 11) return { status: 'Moderate', color: 'text-yellow-600', advice: 'Late morning (9-11 AM) - post-rush, good for starting rides' };
        if (hour >= 11 && hour <= 16) return { status: 'Light', color: 'text-green-600', advice: 'Midday (11 AM-4 PM) - best weekday riding time' };
        if (hour >= 16 && hour <= 19) return { status: 'Heavy', color: 'text-red-600', advice: 'Evening rush (4-7 PM) - peak commute, avoid highways' };
        return { status: 'Very Light', color: 'text-green-600', advice: 'Night (7 PM-6 AM) - minimal traffic, ensure night safety gear' };
    }
}

function getRoadConditions(terrain, toCity) {
    const conditions = {
        'Highway': {
            monsoon: 'MONSOON RISK: Wet roads (45% slippery), visibility 50m, landslide zones active - Reduce speed 40%, use fog lights',
            summer: 'HEAT WARNING: Road temps 60+°C, tar softening, mirages common - Ride early morning, hydrate frequently',
            winter: 'IDEAL: Dry roads, 15-25°C, clear 300m visibility - Perfect riding, watch night frost on bridges',
            general: 'Highway: Expect 60-80 km/h average speed, truck traffic, good fuel availability'
        },
        'Mountain': {
            monsoon: 'DANGER: Hairpin bends wet, visibility 20m fog, rockslides likely - Reduce to 20-30 km/h, use low gear',
            summer: 'ALTITUDE RISK: Above 3000m thin air possible - Breathe deeply, take breaks, carry oxygen if possible',
            winter: 'COLD HAZARD: 0-10°C, ice patches on curves - Use snow tires/chains, brake gently, highest accident risk',
            general: 'Mountain: 25-45 km/h avg, steep grades, emergency services 50+ km away'
        },
        'Scenic Route': {
            monsoon: 'SCENIC MONSOON: Green waterfalls, poor visibility 30m, slippery rocks - Best views but reduce speed 30%',
            summer: 'SCENIC SUMMER: Excellent conditions, 35-40°C heat - Ideal for photography stops, water every 20 km',
            winter: 'SCENIC WINTER: Clear skies, cool 15-20°C, best visibility - Premium riding season for scenic routes',
            general: 'Scenic Routes: Popular stops, plan refills ahead, extra time for photos'
        },
        'City Streets': {
            general: 'Urban traffic: Watch for autos, congestion during peak hours',
            monsoon: 'MONSOON CITY: Waterlogging common, visibility poor, bike handling affected - Avoid low-lying areas, slow down',
            summer: 'SUMMER CITY: 40-45°C heat, thermaling air - Risk of heat exhaustion in traffic jams, stay in shade',
            winter: 'WINTER CITY: Best urban riding, 15-25°C, clear traffic flow'
        },
        'Coastal': {
            monsoon: 'MONSOON RISK: Salt spray, high winds, 70% humidity - Corrosion danger, wash bike daily, check chains',
            summer: 'HEAT COASTAL: 35-40°C, strong sun, salt corrosion - Extreme sunburn risk, sunscreen SPF50+, hydrate constantly',
            winter: 'IDEAL COASTAL: 20-28°C, sea breeze, minimal rain - Best season for coastal rides, visibility 500m+',
            general: 'Coastal: Salt spray damages brakes/chains, refuel every 80 km, check bearings'
        }
    };
    
    let condition = conditions[terrain]?.general || '';
    const month = new Date().getMonth();
    if (month >= 5 && month <= 8) condition = conditions[terrain]?.monsoon || condition;
    else if (month >= 2 && month <= 4) condition = conditions[terrain]?.summer || condition;
    else condition = conditions[terrain]?.winter || condition;
    
    return condition;
}

function getSuggestedHighwayRoute(fromCity, toCity) {
    // First try to find suggestions from the highway network database
    if (typeof getSuggestedHighwaysForRoute === 'function') {
        const suggestions = getSuggestedHighwaysForRoute(fromCity, toCity);
        if (suggestions && suggestions.length > 0) {
            // Return formatted highway suggestion with distance estimate
            const highway = suggestions[0];
            if (highway.highways && highway.highways.length > 0) {
                const hw = highway.highways[0];
                const distance = highway.distance || 'check maps';
                const duration = highway.duration || 'check maps';
                return `${hw} — ${distance} km (~${duration}), check route details`;
            }
        }
    }
    
    // Fallback to comprehensive highway routes in India
    const routes = {
        // North India routes
        'Delhi-Agra': 'NH-19 (Yamuna Expressway) — 3.5 hrs, toll road, excellent condition',
        'Delhi-Dehradun': 'NH-24 via Meerut to Saharanpur, then NH-34 — 5.5 hrs, scenic foothills',
        'Delhi-Jaipur': 'NH-48 (Golden Quadrilateral) — 5 hrs, well-maintained highway',
        'Delhi-Chandigarh': 'NH-44 — 4 hrs, excellent 4-lane highway',
        'Delhi-Rishikesh': 'NH-58 via Meerut-Haridwar — 5.5 hrs, Ganges valley route',
        'Delhi-Manali': 'NH-1 to Chandigarh, then NH-20 via Shimla — 12-14 hrs, mountain highway',
        'Delhi-Jaisalmer': 'NH-15 via Bikaner — 15 hrs, Thar desert route',
        'Delhi-Leh': 'NH-1 to Kargil, then NH-22 via Ladakh — 34 hrs, legendary pass routes',
        'Delhi-Udaipur': 'NH-44 to Jaipur, then NH-79 — 10 hrs, Aravalli route',
        'Delhi-Kolkata': 'NH-2 — 19-20 hrs, longest Indian highway',
        'Chandigarh-Manali': 'NH-20 — 6.5 hrs, scenic foothills with curves',
        'Chandigarh-Shimla': 'NH-5 — 3.5 hrs, winding mountain highway 800+ curves',
        // West India routes
        'Mumbai-Pune': 'NH-48 Expressway — 3 hrs, modern toll highway with multiple breaks',
        'Mumbai-Goa': 'NH-48 + NH-17 (Konkan Coast) — 14 hrs, coastal scenic route',
        'Mumbai-Lonavala': 'NH-4 — 1 hr, uphill mountain pass with curves',
        'Mumbai-Mahabaleshwar': 'NH-4 via Lonavala — 5.5 hrs, strawberry kingdom',
        'Ahmedabad-Rann': 'NH-27 to Bhuj-Rann — 7 hrs, through desert, unique white salt landscape',
        'Ahmedabad-Diu': 'NH-8 via Bhavnagar — 7 hrs, Gujarat coastal route',
        'Ahmedabad-Somnath': 'NH-8 via Rajkot-Junagadh — 7 hrs, temple route',
        'Ahmedabad-Bangalore': 'NH-44 via Indore-Bhopal — 15 hrs, cross-country highway',
        'Ahmedabad-Alleppey': 'NH-44 via Bangalore-Coimbatore — 20+ hrs, longest route',
        'Jaipur-Udaipur': 'NH-79 — 7 hrs, Aravalli mountain pass',
        'Jaipur-Jaisalmer': 'NH-15 — 5 hrs, desert highway through Thar',
        'Jodhpur-Jaisalmer': 'NH-15 — 5 hrs, desert sand dunes route',
        // South India routes
        'Bangalore-Mysore': 'NH-44 via Bidadi — 2.5 hrs, good condition, coffee plantation views',
        'Bangalore-Ooty': 'NH-44 via Mysore — 7.5 hrs, Nilgiri Mountain Railway route',
        'Bangalore-Coorg': 'NH-275 via Ramanagara — 5.5 hrs, coffee country curves',
        'Bangalore-Hampi': 'NH-44 via Chitradurga — 6.5 hrs, UNESCO heritage route',
        'Bangalore-Gokarna': 'NH-48 via Tumkur — 9.5 hrs, coastal Western Ghats',
        'Bangalore-Kodaikanal': 'NH-44 via Salem — 9 hrs, tea gardens & misty hills',
        'Bangalore-Pondicherry': 'NH-44 via Krishnagiri — 6.5 hrs, coastal French colonial route',
        'Bangalore-Dandeli': 'NH-44 via Shimoga — 9.5 hrs, white water rafting gateway',
        'Bangalore-Gandikota': 'NH-44 via Nandi Hills — 6 hrs, Grand Canyon of India',
        'Bangalore-Delhi': 'NH-44 (longest highway) via Hyderabad — 28-30 hrs, well-maintained',
        'Chennai-Pondicherry': 'NH-14 (East Coast Road) — 2.5 hrs, coastal scenic views',
        'Chennai-Ooty': 'NH-44 via Krishnagiri-Coimbatore — 8 hrs, mountain pass',
        'Kochi-Munnar': 'NH-44 via Kothamangalam — 4 hrs, tea plantation route',
        'Kochi-Thekkady': 'NH-44 via Kumily — 4 hrs, spice plantation highway',
        'Kochi-Alleppey': 'NH-66 coastal road — 1.5 hrs, backwater scenic route',
        // Long cross-country routes
        'Mumbai-Bangalore': 'NH-48 — 15-16 hrs, backbone highway',
        'Mumbai-Delhi': 'NH-48 — 16-17 hrs, north-south corridor',
        'Mumbai-Kolkata': 'NH-26 via Aurangabad-Nagpur — 30+ hrs, east corridor',
        'Goa-Bangalore': 'NH-44 via Hubli — 9 hrs, Western Ghats pass',
        'Goa-Gokarna': 'NH-66 coastal road — 3 hrs, Om Beach route',
        'Kolkata-Delhi': 'NH-2 — 20-21 hrs, longest Indian highway',
        'Kolkata-Mumbai': 'NH-26 via Nagpur — 32 hrs, east-west traverse',
    };
    
    // Check for exact or reverse match
    const key = `${fromCity}-${toCity}`;
    const reverseKey = `${toCity}-${fromCity}`;
    
    const match = routes[key] || routes[reverseKey];
    
    // If exact match not found, provide a generic highway suggestion
    if (!match) {
        return `NH Highway connecting ${fromCity} to ${toCity} — Check Google Maps for real-time route details via NH highways`;
    }
    
    return match;
}

function getIntermediateStops(fromCity, toCity) {
    // PURE DYNAMIC ALGORITHM - NO PREDEFINED ROUTES
    const fromDest = POPULAR_DESTINATIONS.find(d => d.city.toLowerCase() === fromCity.toLowerCase());
    const toDest = POPULAR_DESTINATIONS.find(d => d.city.toLowerCase() === toCity.toLowerCase());
    
    // If cities not found, return empty
    if (!fromDest || !toDest) {
        return [{
            name: 'Route cannot be calculated',
            distance: '—',
            duration: '—',
            type: 'Error',
            highlight: `Cities "${fromCity}" or "${toCity}" not found in database`
        }];
    }
    
    // Calculate route vector
    const vectorLat = toDest.lat - fromDest.lat;
    const vectorLon = toDest.lon - fromDest.lon;
    const vectorMagn = Math.sqrt(vectorLat * vectorLat + vectorLon * vectorLon);
    
    // If same city, return empty
    if (vectorMagn === 0) {
        return [{
            name: 'Same destination',
            distance: '0 km',
            duration: '0 min',
            type: 'Info',
            highlight: 'Source and destination are the same'
        }];
    }
    
    const totalRouteKm = vectorMagn * 111 * 1.3; // Curved road factor
    
    // Normalize direction vector
    const unitLat = vectorLat / vectorMagn;
    const unitLon = vectorLon / vectorMagn;
    
    // Get all candidate cities (exclude source and destination)
    const allDests = POPULAR_DESTINATIONS.filter(d => 
        d.city.toLowerCase() !== fromCity.toLowerCase() && 
        d.city.toLowerCase() !== toCity.toLowerCase()
    );
    
    // Calculate metrics for each city
    const candidates = allDests.map(city => {
        const cityVecLat = city.lat - fromDest.lat;
        const cityVecLon = city.lon - fromDest.lon;
        
        // Dot product: projection onto direct line
        const dotProduct = cityVecLat * unitLat + cityVecLon * unitLon;
        
        // Cross product: perpendicular distance
        const crossProduct = Math.abs(cityVecLat * unitLon - cityVecLon * unitLat);
        
        const positionRatio = dotProduct / vectorMagn;
        const perpDistKm = crossProduct * 111;
        const distFromSourceKm = dotProduct * 111 * 1.3;
        
        // IMPROVED SCORING: Multi-factor algorithm with hard constraints
        let score = 0;
        
        // HARD CONSTRAINT: Cities must be reasonably close to the direct path
        // Reject any city more than 120 km perpendicular from the route
        if (perpDistKm > 120) {
            return {
                city: city.city,
                distFromSourceKm,
                perpDistKm,
                positionRatio,
                score: -999 // REJECTED - too far off path
            };
        }
        
        // Only score if roughly on the path (5-97% of route for better endpoint flexibility)
        if (positionRatio > 0.05 && positionRatio < 0.97) {
            // Factor 1: Distance from path (prefer cities very close to route) - PRIMARY FACTOR
            const pathScore = Math.max(0, 80 - (perpDistKm * 2)); // Very strong penalty for off-path
            
            // Only apply bonuses if city is decently on the route
            if (pathScore > 15) {
                // Factor 2: Distribution along route (sinusoidal, stronger center boost)
                const distributionScore = 40 * Math.pow(Math.sin(positionRatio * Math.PI), 1.2);
                
                // Factor 3: Fuel availability (major cities more reliable) - only if on path
                const isMajorCity = city.major ? 15 : 0;
                
                // Factor 4: Population/prominence (larger cities are better stops)
                const prominenceScore = Math.min(10, city.major ? 10 : 3);
                
                score = pathScore + distributionScore + isMajorCity + prominenceScore;
            } else {
                // Very off-path: minimal score even if major city
                score = Math.max(0, pathScore + 5);
            }
        }
        
        return {
            city: city.city,
            distFromSourceKm,
            perpDistKm,
            positionRatio,
            score
        };
    });
    
    // Filter out rejected cities (score < 0)
    const validCandidates = candidates.filter(c => c.score >= 0);
    
    // Sort by score (highest first)
    const sorted = validCandidates.sort((a, b) => b.score - a.score);
    
    // Determine how many stops to include
    let targetStops;
    if (totalRouteKm < 250) targetStops = 1;
    else if (totalRouteKm < 500) targetStops = 2;
    else if (totalRouteKm < 1000) targetStops = 3;
    else if (totalRouteKm < 1500) targetStops = 4;
    else targetStops = 5;
    
    // Get top candidates - limit to those with reasonable scores
    const topCandidates = sorted.filter(c => c.score > 10).slice(0, Math.max(targetStops * 3, 15));
    
    // Sort by distance along route (for display order)
    const routeOrder = topCandidates.sort((a, b) => a.distFromSourceKm - b.distFromSourceKm);
    
    // Select evenly distributed stops
    const selectedStops = [];
    if (routeOrder.length > 0) {
        // Add first good stop (prefer 20-30% of route)
        const firstGoodIdx = routeOrder.findIndex(s => s.positionRatio > 0.20 && s.positionRatio < 0.35 && s.perpDistKm < 80);
        if (firstGoodIdx >= 0) {
            selectedStops.push(routeOrder[firstGoodIdx]);
        } else {
            selectedStops.push(routeOrder[0]); // fallback to first if no good candidate
        }
        
        // Add more stops, trying to space them evenly
        const spacing = totalRouteKm / (targetStops + 1);
        const minSpacing = Math.max(spacing * 0.5, 50); // Minimum 50 km between stops
        
        for (let i = 0; i < routeOrder.length && selectedStops.length < targetStops; i++) {
            const candidate = routeOrder[i];
            
            // Check distance from all selected stops
            let spacingOkay = true;
            for (const selected of selectedStops) {
                const distance = Math.abs(candidate.distFromSourceKm - selected.distFromSourceKm);
                if (distance < minSpacing) {
                    spacingOkay = false;
                    break;
                }
            }
            
            // Add if good spacing and not already selected
            if (spacingOkay && !selectedStops.includes(candidate)) {
                selectedStops.push(candidate);
            }
        }
        
        // If still need more stops, relax spacing constraint
        if (selectedStops.length < targetStops) {
            for (let i = 0; i < routeOrder.length && selectedStops.length < targetStops; i++) {
                if (!selectedStops.includes(routeOrder[i])) {
                    const candidate = routeOrder[i];
                    let spacingOkay = true;
                    for (const selected of selectedStops) {
                        if (Math.abs(candidate.distFromSourceKm - selected.distFromSourceKm) < 40) {
                            spacingOkay = false;
                            break;
                        }
                    }
                    if (spacingOkay) selectedStops.push(candidate);
                }
            }
        }
        
        // Final sort by position along route for display
        selectedStops.sort((a, b) => a.distFromSourceKm - b.distFromSourceKm);
    }
    
    // Convert to display format
    const stopsData = selectedStops.map((stop, idx) => {
        // distance is in km, assume average 55 km/hr mixed traffic
        const hours = stop.distFromSourceKm / 55;
        const hrs = Math.floor(hours);
        const mins = Math.round((hours - hrs) * 60 / 15) * 15; // Round to nearest 15 min
        const durationStr = hrs > 0 
            ? (mins > 0 ? `${hrs} hrs ${mins} min` : `${hrs} hrs`)
            : `${Math.max(15, mins)} min`;
        
        return {
            name: stop.city,
            distance: Math.round(stop.distFromSourceKm) + ' km',
            duration: durationStr,
            type: idx === 0 ? 'First Stop' : (idx === selectedStops.length - 1 ? 'Final Stop' : 'Rest Stop'),
            highlight: 'Good spot to stretch, refuel & refresh'
        };
    });
    
    // Ensure always return at least a fallback
    if (stopsData.length === 0) {
        return [{
            name: 'Midway Point',
            distance: Math.round(totalRouteKm / 2) + ' km',
            duration: Math.round(totalRouteKm / 120) + ' hrs approx',
            type: 'Suggested Stop',
            highlight: 'Stop approximately midway on your journey'
        }];
    }
    
    return stopsData;
}

async function planTrip() {
    const fromVal = document.getElementById('from-city').value.trim();
    const toVal = document.getElementById('to-city').value.trim();
    const terrain = document.getElementById('terrain').value;
    const summaryDiv = document.getElementById('trip-summary');
    const scenicDiv = document.getElementById('scenic-stops');

    if (!fromVal || !toVal) {
        summaryDiv.innerHTML = '<p class="text-red-500 font-semibold">Please enter both From and To cities.</p>';
        return;
    }

    const curatedMatch = CURATED_ROUTES.find(r =>
        (r.from.toLowerCase() === fromVal.toLowerCase() && r.to.toLowerCase() === toVal.toLowerCase()) ||
        (r.from.toLowerCase() === toVal.toLowerCase() && r.to.toLowerCase() === fromVal.toLowerCase())
    );

    const fromDest = POPULAR_DESTINATIONS.find(d => d.city.toLowerCase() === fromVal.toLowerCase());
    const toDest = POPULAR_DESTINATIONS.find(d => d.city.toLowerCase() === toVal.toLowerCase());

    if (!fromDest) {
        summaryDiv.innerHTML = '<p class="text-red-500 font-semibold">Source city "' + fromVal + '" not found.</p>';
        return;
    }
    if (!toDest) {
        summaryDiv.innerHTML = '<p class="text-red-500 font-semibold">Destination city "' + toVal + '" not found.</p>';
        return;
    }

    let dist = '--', dur = '--', source = '', osrmRoute = null;

    if (fromDest && toDest) {
        summaryDiv.innerHTML = '<p class="text-blue-500 font-semibold">Calculating route via OSRM...</p>';
        osrmRoute = await getOSRMRoute(fromDest.lon, fromDest.lat, toDest.lon, toDest.lat);
        if (osrmRoute) {
            dist = osrmRoute.distance;
            dur = formatDuration(osrmRoute.duration);
            source = 'OSRM (real road distance)';
        } else {
            dist = calcDistance(fromDest, toDest);
            dur = Math.round(dist / 60) + ' hrs';
            source = 'Estimated (straight-line x 1.3)';
        }
    }

    if (curatedMatch) {
        dist = curatedMatch.distance;
        dur = curatedMatch.duration;
        source = 'Curated route data';
    }

    if (dist !== '--') {
        document.getElementById('distance').value = typeof dist === 'number' ? dist : dist;
        document.getElementById('duration').value = dur;
    }

    const trafficPred = getTrafficPrediction();
    const roadCondition = getRoadConditions(terrain, toVal);
    const suggestedRoute = curatedMatch
        ? curatedMatch.route
        : getSuggestedHighwayRoute(fromVal, toVal);
    const fallbackPetrolStations = getPetrolStationsAlongRoute(fromVal, toVal, fromDest, toDest);
    const allPetrolStations = await getDynamicPetrolStationsAlongRoute(osrmRoute, fallbackPetrolStations);

    let html = '<div id="trip-route-map" class="mt-2 mb-4 rounded-xl overflow-hidden border border-gray-600" style="height:400px;position:relative;z-index:0;"></div>';
    html += '<div class="grid grid-cols-2 gap-4">';
    html += '<div class="bg-purple-50 p-4 rounded"><p class="text-sm text-gray-600">Route</p><p class="font-bold text-lg">' + fromVal + ' to ' + toVal + '</p></div>';
    html += '<div class="bg-blue-50 p-4 rounded"><p class="text-sm text-gray-600">Terrain</p><p class="font-bold text-lg">' + terrain + '</p></div>';
    html += '<div class="bg-green-50 p-4 rounded"><p class="text-sm text-gray-600">Distance</p><p class="font-bold text-lg">' + (dist === '--' ? '--' : dist + ' km') + '</p>';
    if (source) html += '<p class="text-xs text-gray-400 mt-1">' + source + '</p>';
    html += '</div>';
    html += '<div class="bg-orange-50 p-4 rounded"><p class="text-sm text-gray-600">Est. Duration</p><p class="font-bold text-lg">' + (dur === '--' ? '--' : '~' + dur) + '</p></div>';
    html += '</div>';

    html += '<div class="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">';
    html += '<div class="p-4 rounded border-l-4 border-blue-500 bg-blue-50">';
    html += '<p class="text-sm font-bold text-gray-700">Current Traffic: <span class="' + trafficPred.color + '">' + trafficPred.status + '</span></p>';
    html += '<p class="text-xs text-gray-600 mt-2">' + trafficPred.advice + '</p>';
    html += '</div>';
    html += '<div class="p-4 rounded border-l-4 border-orange-500 bg-orange-50">';
    html += '<p class="text-sm font-bold text-gray-700">Road Conditions</p>';
    html += '<p class="text-xs text-gray-600 mt-2">' + roadCondition + '</p>';
    html += '</div>';
    html += '</div>';

    html += '<div class="mt-4 p-3 bg-gray-50 rounded text-sm text-gray-600">';
    html += '<strong>Tip:</strong> ';
    if (terrain === 'Mountain') html += 'Carry extra warm layers and check brake fluid.';
    else if (terrain === 'Highway') html += 'Keep your tank full - fuel stations can be sparse.';
    else if (terrain === 'Scenic Route') html += 'Start early to catch golden hour light!';
    else html += 'Watch for heavy traffic during peak hours.';
    html += '</div>';

    if (suggestedRoute) {
        const googleMapsUrl = `https://www.google.com/maps/dir/${fromDest.lat},${fromDest.lon}/${toDest.lat},${toDest.lon}/`;
        const mapplsUrl = `https://maps.mappls.com/directions?origin=${fromDest.lat},${fromDest.lon}&destination=${toDest.lat},${toDest.lon}&profile=driving`;
        const intermediateCities = getIntermediateStops(fromVal, toVal);
        let waypointGoogleUrl = googleMapsUrl;
        if (intermediateCities && intermediateCities.length > 0) {
            const wpCities = intermediateCities.slice(0, 3).map(s => encodeURIComponent(s.name + ', India')).join('/');
            waypointGoogleUrl = `https://www.google.com/maps/dir/${fromDest.lat},${fromDest.lon}/${wpCities}/${toDest.lat},${toDest.lon}/`;
        }

        // Midpoint and quarter-points for POI searches along route
        const midLat = (((fromDest.lat + toDest.lat) / 2)).toFixed(5);
        const midLon = (((fromDest.lon + toDest.lon) / 2)).toFixed(5);
        const q1Lat = (((fromDest.lat * 3 + toDest.lat) / 4)).toFixed(5);
        const q1Lon = (((fromDest.lon * 3 + toDest.lon) / 4)).toFixed(5);
        const q3Lat = (((fromDest.lat + toDest.lat * 3) / 4)).toFixed(5);
        const q3Lon = (((fromDest.lon + toDest.lon * 3) / 4)).toFixed(5);

        // Google Maps search URLs — using mid-route coords so results cluster around the journey
        const gmFuelMid   = `https://www.google.com/maps/search/petrol+pump+fuel+station/@${midLat},${midLon},10z`;
        const gmFoodMid   = `https://www.google.com/maps/search/dhaba+restaurant+highway/@${midLat},${midLon},10z`;
        const gmFuelQ1    = `https://www.google.com/maps/search/petrol+pump/@${q1Lat},${q1Lon},11z`;
        const gmFuelQ3    = `https://www.google.com/maps/search/petrol+pump/@${q3Lat},${q3Lon},11z`;
        const gmFoodFrom  = `https://www.google.com/maps/search/dhaba+restaurant/@${fromDest.lat},${fromDest.lon},11z`;
        const gmFoodTo    = `https://www.google.com/maps/search/dhaba+restaurant/@${toDest.lat},${toDest.lon},11z`;
        const mapplsFuel  = `https://maps.mappls.com/?search=petrolpump&center=${midLat},${midLon}&zoom=10`;
        const mapplsFood  = `https://maps.mappls.com/?search=restaurant+dhaba&center=${midLat},${midLon}&zoom=10`;

        html += '<div class="mt-4 p-4 bg-yellow-50 rounded border border-yellow-200">';
        html += '<h4 class="font-bold text-yellow-700 mb-2">&#128506; Suggested Route Details</h4>';
        html += '<p class="text-sm text-gray-700 mb-3">' + suggestedRoute + '</p>';

        // --- Row 1: Navigation ---
        html += '<p class="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-3 mb-1">Open Route In</p>';
        html += '<div class="flex flex-wrap gap-2">';

        html += `<button onclick="openNavLink('${googleMapsUrl}')"
            class="inline-flex items-center gap-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm cursor-pointer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#EA4335"/><circle cx="12" cy="9" r="2.5" fill="white"/></svg>
            Google Maps</button>`;

        if (intermediateCities && intermediateCities.length > 0) {
            html += `<button onclick="openNavLink('${waypointGoogleUrl}')"
                class="inline-flex items-center gap-1 px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm cursor-pointer">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" fill="#EA4335"/><circle cx="12" cy="9" r="2.5" fill="white"/></svg>
                With Stops</button>`;
        }

        html += `<button onclick="openNavLink('${mapplsUrl}')"
            class="inline-flex items-center gap-1 px-3 py-2 bg-orange-500 rounded-lg text-sm font-medium text-white hover:bg-orange-600 shadow-sm cursor-pointer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/><circle cx="12" cy="9" r="2.5" fill="orange"/></svg>
            Mappls (India)</button>`;

        html += '</div>';

        // --- Row 2: Fuel Stations Along Route ---
        html += '<p class="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-4 mb-1">&#9981;&#65039; Fuel Stations Along Route</p>';
        html += '<div class="flex flex-wrap gap-2">';
        html += `<button onclick="openNavLink('${gmFuelQ1}')"
            class="inline-flex items-center gap-1 px-3 py-2 bg-green-50 border border-green-300 rounded-lg text-sm font-medium text-green-800 hover:bg-green-100 shadow-sm cursor-pointer">
            ⛽ Near Start (25%)</button>`;
        html += `<button onclick="openNavLink('${gmFuelMid}')"
            class="inline-flex items-center gap-1 px-3 py-2 bg-green-50 border border-green-300 rounded-lg text-sm font-medium text-green-800 hover:bg-green-100 shadow-sm cursor-pointer">
            ⛽ Mid-Route</button>`;
        html += `<button onclick="openNavLink('${gmFuelQ3}')"
            class="inline-flex items-center gap-1 px-3 py-2 bg-green-50 border border-green-300 rounded-lg text-sm font-medium text-green-800 hover:bg-green-100 shadow-sm cursor-pointer">
            ⛽ Near End (75%)</button>`;
        html += `<button onclick="openNavLink('${mapplsFuel}')"
            class="inline-flex items-center gap-1 px-3 py-2 bg-orange-50 border border-orange-300 rounded-lg text-sm font-medium text-orange-800 hover:bg-orange-100 shadow-sm cursor-pointer">
            ⛽ Mappls Pumps</button>`;
        html += '</div>';

        // --- Row 3: Food & Rest Stops ---
        html += '<p class="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-4 mb-1">&#127374; Food & Rest Stops</p>';
        html += '<div class="flex flex-wrap gap-2">';
        html += `<button onclick="openNavLink('${gmFoodFrom}')"
            class="inline-flex items-center gap-1 px-3 py-2 bg-red-50 border border-red-300 rounded-lg text-sm font-medium text-red-800 hover:bg-red-100 shadow-sm cursor-pointer">
            🍽️ Near ${fromVal}</button>`;
        html += `<button onclick="openNavLink('${gmFoodMid}')"
            class="inline-flex items-center gap-1 px-3 py-2 bg-red-50 border border-red-300 rounded-lg text-sm font-medium text-red-800 hover:bg-red-100 shadow-sm cursor-pointer">
            🍽️ Mid-Route Dhabas</button>`;
        html += `<button onclick="openNavLink('${gmFoodTo}')"
            class="inline-flex items-center gap-1 px-3 py-2 bg-red-50 border border-red-300 rounded-lg text-sm font-medium text-red-800 hover:bg-red-100 shadow-sm cursor-pointer">
            🍽️ Near ${toVal}</button>`;
        html += `<button onclick="openNavLink('${mapplsFood}')"
            class="inline-flex items-center gap-1 px-3 py-2 bg-orange-50 border border-orange-300 rounded-lg text-sm font-medium text-orange-800 hover:bg-orange-100 shadow-sm cursor-pointer">
            🍽️ Mappls Food</button>`;
        html += '</div>';

        if (curatedMatch) {
            html += '<p class="text-xs text-yellow-700 mt-3">Source: Curated route data</p>';
        } else {
            html += '<p class="text-xs text-yellow-700 mt-3">Source: Highway network suggestion</p>';
        }
        html += '</div>';
    }

    // Show intermediate stops
    const intermediateStops = getIntermediateStops(fromVal, toVal);
    if (intermediateStops && intermediateStops.length > 0) {
        html += '<div class="mt-4 p-4 bg-indigo-50 rounded border border-indigo-200">';
        html += '<h4 class="font-bold text-indigo-700 mb-3">Intermediate Stops</h4>';
        html += '<div class="space-y-2">';
        for (let i = 0; i < intermediateStops.length; i++) {
            const stop = intermediateStops[i];
            if (!stop || !stop.name) continue; // Skip if invalid
            
            html += '<div class="bg-white p-3 rounded border-l-4 border-indigo-500">';
            html += '<div class="flex justify-between items-start">';
            html += '<div class="flex-1">';
            html += '<p class="font-semibold text-gray-800">' + stop.name + '</p>';
            html += '<p class="text-sm text-gray-600 mt-1">' + stop.highlight + '</p>';
            
            // Add petrol station info safely
            const petrolStations = getNearbyPetrolStations(stop.name);
            if (petrolStations && petrolStations.length > 0) {
                html += '<div class="mt-2 p-2 bg-green-50 border border-green-200 rounded text-xs">';
                html += '<p class="font-bold text-green-700">⛽ Fuel Available:</p>';
                for (let j = 0; j < petrolStations.length && j < 3; j++) {
                    const ps = petrolStations[j];
                    if (ps && ps.brand) {
                        html += '<p class="text-green-700">' + ps.brand + ' — ' + ps.fuel + ' (' + ps.hours + ')</p>';
                    }
                }
                html += '</div>';
            }
            
            html += '</div>';
            html += '<div class="text-right text-xs whitespace-nowrap ml-2">';
            html += '<p class="text-indigo-600 font-bold">' + (stop.distance || '?') + ' km</p>';
            html += '<p class="text-gray-500">' + (stop.duration || '?') + '</p>';
            html += '</div>';
            html += '</div>';
            html += '</div>';
        }
        html += '</div>';
        html += '</div>';
    }

    if (allPetrolStations && allPetrolStations.length > 0) {
        html += '<div class="mt-4 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded border-2 border-yellow-300">';
        html += '<div class="flex justify-between items-center mb-3">';
        html += '<h4 class="font-bold text-yellow-800">⛽ Fuel Pumps Along Route <span class="text-sm font-normal bg-yellow-200 text-yellow-900 px-2 py-0.5 rounded-full ml-1">' + allPetrolStations.length + ' found</span></h4>';
        html += '</div>';
        html += '<div class="space-y-2 max-h-96 overflow-y-auto pr-1">';

        for (let i = 0; i < allPetrolStations.length; i++) {
            const station = allPetrolStations[i];
            if (!station) continue;

            const isDirect = station.onRoute === 'Direct';
            const borderColor = isDirect ? 'border-green-500' : 'border-orange-400';
            const bgColor    = isDirect ? 'bg-green-50'      : 'bg-orange-50';
            const badgeCls   = isDirect ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800';
            const statusIcon = isDirect ? '📍' : '🚩';

            // Build navigation links only when we have coordinates
            let navLinks = '';
            if (typeof station.lat === 'number' && typeof station.lon === 'number') {
                const gmUrl     = `https://www.google.com/maps/search/?api=1&query=${station.lat},${station.lon}`;
                const mapplsUrl = `https://maps.mappls.com/?search=petrolpump&center=${station.lat},${station.lon}&zoom=16`;
                navLinks = `<div class="flex gap-1 mt-2 flex-wrap">
                    <button onclick="openNavLink('${gmUrl}')"
                       class="inline-flex items-center gap-1 px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-700 hover:bg-gray-50 shadow-sm cursor-pointer">
                       🗺️ Google Maps</button>
                    <button onclick="openNavLink('${mapplsUrl}')"
                       class="inline-flex items-center gap-1 px-2 py-1 bg-orange-500 rounded text-xs text-white hover:bg-orange-600 shadow-sm cursor-pointer">
                       📍 Mappls</button>
                </div>`;
            }

            html += `<div class="${bgColor} p-3 rounded border-l-4 ${borderColor}">`;
            html += `<div class="flex justify-between items-start gap-2">`;
            html += `<div class="flex-1 min-w-0">`;
            html += `<div class="flex items-center gap-2 flex-wrap">`;
            html += `<p class="font-semibold text-gray-800 text-sm">${statusIcon} ${station.label || station.city}</p>`;
            html += `<span class="text-xs ${badgeCls} px-2 py-0.5 rounded-full font-medium">${station.onRoute}</span>`;
            html += `</div>`;
            if (station.locality) {
                html += `<p class="text-xs text-gray-500 mt-0.5 truncate">${station.locality}</p>`;
            }
            if (station.pumps && station.pumps.length > 0) {
                html += `<div class="mt-1.5 flex flex-wrap gap-1">`;
                for (const pump of station.pumps) {
                    if (!pump) continue;
                    const fuelBadges = (pump.fuel || '').split(',').map(f => f.trim()).filter(Boolean)
                        .map(f => `<span class="bg-white border border-gray-200 text-gray-700 text-xs px-1.5 py-0.5 rounded">${f}</span>`).join('');
                    html += `<span class="text-xs font-medium text-gray-700">${pump.brand || 'Pump'}</span>`;
                    html += fuelBadges;
                    if (pump.hours && pump.hours !== 'Hours not listed') {
                        html += `<span class="text-xs text-gray-400">🕐 ${pump.hours}</span>`;
                    }
                }
                html += `</div>`;
            }
            html += navLinks;
            html += `</div>`;
            html += `<div class="text-right text-xs whitespace-nowrap shrink-0">`;
            html += `<p class="font-bold text-orange-700 text-sm">${Math.round(station.distFromStart)} km</p>`;
            html += `<p class="text-gray-400">from start</p>`;
            if (station.perpDist !== undefined) {
                html += `<p class="text-gray-400">${station.perpDist < 1 ? '<1' : Math.round(station.perpDist)} km off route</p>`;
            }
            if (station.source) {
                const srcColor = station.source === 'Mappls' ? 'text-orange-500' : station.source === 'OpenStreetMap' ? 'text-blue-500' : 'text-gray-400';
                html += `<p class="${srcColor} font-medium mt-1">${station.source}</p>`;
            }
            html += `</div>`;
            html += `</div>`;
            html += `</div>`;
        }

        html += '</div>';
        html += '<p class="text-xs text-gray-500 mt-2">📍 Direct = within 2 km of route &nbsp;|&nbsp; 🚩 Nearby = slight detour</p>';
        html += '</div>';
    }

    if (curatedMatch) {
        html += '<div class="mt-4 p-4 bg-purple-50 rounded border border-purple-200">';
        html += '<h4 class="font-bold text-purple-700 mb-2">Curated Route Info</h4>';
        html += '<p class="text-sm"><strong>Distance:</strong> ' + curatedMatch.distance + ' km, <strong>Duration:</strong> ' + curatedMatch.duration + ', <strong>Difficulty:</strong> ' + curatedMatch.difficulty + '</p>';
        html += '<p class="text-sm mt-1"><strong>Route:</strong> ' + curatedMatch.route + '</p>';
        html += '<p class="text-sm mt-1"><strong>Highlights:</strong> ' + curatedMatch.highlights + '</p>';
        html += '<p class="text-sm mt-1 text-purple-600"><strong>Best Time:</strong> ' + curatedMatch.bestTime + '</p>';
        html += '</div>';
    }

    summaryDiv.innerHTML = html;
    initTripRouteMap(osrmRoute, allPetrolStations, fromDest, toDest, fromVal, toVal);

    if (scenicDiv) {
        const searchTerm = toVal.toLowerCase();
        const nearby = PHOTO_LOCATIONS.filter(p =>
            p.location.toLowerCase().includes(searchTerm) ||
            p.name.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm)
        ).slice(0, 5);

        if (nearby.length) {
            let scenicHtml = '';
            for (let s of nearby) {
                scenicHtml += '<div class="bg-gray-50 p-4 rounded flex items-center gap-4">';
                scenicHtml += '<img src="' + s.photoUrl + '" class="w-16 h-16 rounded object-cover" style="display:block">';
                scenicHtml += '<div>';
                scenicHtml += '<p class="font-bold">' + s.name + '</p>';
                scenicHtml += '<p class="text-xs text-gray-500">' + s.location + ' - ' + s.description + '</p>';
                scenicHtml += '<p class="text-xs text-purple-600">Best time: ' + s.bestTime + '</p>';
                scenicHtml += '</div>';
                scenicHtml += '</div>';
            }
            scenicDiv.innerHTML = scenicHtml;
        } else {
            scenicDiv.innerHTML = '<p class="text-gray-400 text-sm">No scenic stops found near ' + toVal + '.</p>';
        }
    }
}

// Auto-calculate distance when cities change
document.addEventListener('DOMContentLoaded', function () {
    initSession(); // Fetch HMAC session token from backend (keeps API keys server-side)
    loadPlanner(); // Load the cities list for autocomplete
    
    ['from-city', 'to-city'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', async function () {
            const from = POPULAR_DESTINATIONS.find(d => d.city.toLowerCase() === document.getElementById('from-city').value.trim().toLowerCase());
            const to = POPULAR_DESTINATIONS.find(d => d.city.toLowerCase() === document.getElementById('to-city').value.trim().toLowerCase());
            if (from && to) {
                const osrm = await getOSRMRoute(from.lon, from.lat, to.lon, to.lat);
                if (osrm) {
                    document.getElementById('distance').value = osrm.distance;
                    document.getElementById('duration').value = formatDuration(osrm.duration);
                } else {
                    const dist = calcDistance(from, to);
                    document.getElementById('distance').value = dist;
                    document.getElementById('duration').value = Math.round(dist / 60) + ' hrs';
                }
            }
        });
    });
});

// ============= GEAR GUIDE =============

function loadGearGuide() {
    filterGear('all');
    // Budget builds
    const budgetDiv = document.getElementById('budget-builds');
    if (budgetDiv) {
        budgetDiv.innerHTML = `
            <h3 class="text-2xl font-bold mb-4">&#128176; Sample Budget Builds</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl shadow-lg p-6 border-t-4 border-green-500">
                    <h4 class="font-bold text-lg mb-1">&#127793; Starter Kit</h4>
                    <p class="text-green-700 font-bold text-xl mb-3">\u20B97,000 - 12,000</p>
                    <ul class="text-sm text-gray-700 space-y-1">
                        <li>\u2022 Helmet: Axor Hunter (~\u20B93,400)</li>
                        <li>\u2022 Gloves: TVS Racing/Basic (~\u20B91,500)</li>
                        <li>\u2022 Good shoes + proper clothing</li>
                        <li>\u2022 Optional: Riding jacket (~\u20B94-6k)</li>
                    </ul>
                    <p class="text-xs text-gray-500 mt-3">Best for: Daily city commute</p>
                </div>
                <div class="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-lg p-6 border-t-4 border-blue-500">
                    <h4 class="font-bold text-lg mb-1">&#128171; Touring Ready</h4>
                    <p class="text-blue-700 font-bold text-xl mb-3">\u20B920,000 - 30,000</p>
                    <ul class="text-sm text-gray-700 space-y-1">
                        <li>\u2022 Helmet: SMK Typhoon (~\u20B98-10k)</li>
                        <li>\u2022 Jacket: Rynox Air GT4 (~\u20B96k)</li>
                        <li>\u2022 Gloves: Viaterra Holeshot (~\u20B93.4k)</li>
                        <li>\u2022 Pants: Rynox Air GT (~\u20B94-5k)</li>
                        <li>\u2022 Boots: Axor Slipstream (~\u20B94-5k)</li>
                    </ul>
                    <p class="text-xs text-gray-500 mt-3">Best for: Weekend highway trips</p>
                </div>
                <div class="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl shadow-lg p-6 border-t-4 border-red-500">
                    <h4 class="font-bold text-lg mb-1">&#128293; Premium Setup</h4>
                    <p class="text-red-700 font-bold text-xl mb-3">\u20B960,000 - 1,00,000</p>
                    <ul class="text-sm text-gray-700 space-y-1">
                        <li>\u2022 Helmet: KYT TT Course (~\u20B915-18k)</li>
                        <li>\u2022 Jacket: Viaterra Kruger Air (~\u20B911k)</li>
                        <li>\u2022 Pants: Viaterra Kruger (~\u20B98.5k)</li>
                        <li>\u2022 Gloves: Viaterra Grid MK3 (~\u20B94k)</li>
                        <li>\u2022 Boots: LS2 Adventure (~\u20B915k)</li>
                        <li>\u2022 Knee Guards + Base Layers</li>
                    </ul>
                    <p class="text-xs text-gray-500 mt-3">Best for: Serious touring, 5+ year investment</p>
                </div>
            </div>
        `;
    }
    // Gear websites
    const websitesDiv = document.getElementById('gear-websites');
    if (websitesDiv) {
        websitesDiv.innerHTML = GEAR_WEBSITES.map(site => `
            <a href="${site.url}" target="_blank" class="block bg-gray-50 rounded-lg p-4 hover:shadow-md transition card-hover border border-gray-100 ${site.recommended ? 'ring-2 ring-green-200' : ''}">
                <div class="flex items-start justify-between mb-2">
                    <h4 class="font-bold">${site.name}</h4>
                    ${site.recommended ? '<span class="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-bold">Recommended</span>' : ''}
                </div>
                <span class="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">${site.category}</span>
                <p class="text-sm text-gray-600 mt-2">${site.description}</p>
            </a>
        `).join('');
    }
    // Communities
    const commDiv = document.getElementById('gear-communities');
    if (commDiv) {
        commDiv.innerHTML = GEAR_COMMUNITIES.map(c => `
            <a href="${c.url}" target="_blank" class="block bg-orange-50 rounded-lg p-4 hover:shadow-md transition card-hover border border-orange-100">
                <div class="flex items-center gap-3 mb-2">
                    <i class="fab fa-reddit-alien text-orange-500 text-2xl"></i>
                    <div>
                        <h4 class="font-bold">${c.name}</h4>
                        <span class="text-xs text-gray-500">${c.members} visitors</span>
                    </div>
                </div>
                <p class="text-sm text-gray-600">${c.description}</p>
            </a>
        `).join('');
    }
    // Load vendor stores and biker websites
    filterVendors('all');
    renderBikerWebsites('all');
}

function filterGear(category) {
    const container = document.getElementById('gear-container');
    if (!container) return;
    const catIcons = { helmets: '\u{1F9E2}', jackets: '\u{1F9E5}', pants: '\u{1F456}', gloves: '\u{1F9E4}', boots: '\u{1FA7E}', extras: '\u{1F6E0}\uFE0F' };
    const catColors = { helmets: 'blue', jackets: 'green', pants: 'purple', gloves: 'orange', boots: 'teal', extras: 'pink' };
    const categories = category === 'all' ? Object.keys(GEAR_RECOMMENDATIONS) : [category];
    container.innerHTML = categories.map(cat => {
        const items = GEAR_RECOMMENDATIONS[cat];
        if (!items) return '';
        const color = catColors[cat] || 'gray';
        return `
            <div>
                <h3 class="text-xl font-bold mb-4 flex items-center gap-2">
                    <span class="text-2xl">${catIcons[cat] || '\u2699\uFE0F'}</span>
                    ${cat.charAt(0).toUpperCase() + cat.slice(1)}
                    <span class="text-sm font-normal text-gray-500">(${items.length} options)</span>
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    ${items.map(item => `
                        <div class="bg-white rounded-xl shadow-md p-5 card-hover border border-gray-100 ${item.recommended ? 'ring-2 ring-' + color + '-200' : ''}">
                            <div class="flex items-start justify-between mb-2">
                                <div>
                                    <h4 class="font-bold text-lg">${item.brand}</h4>
                                    <p class="text-sm text-gray-500">${item.model}</p>
                                </div>
                                ${item.recommended ? '<span class="px-2 py-0.5 bg-red-100 text-red-700 text-xs rounded-full font-bold">\u2B50 Top Pick</span>' : ''}
                            </div>
                            <div class="flex flex-wrap gap-2 mb-3">
                                <span class="text-sm font-bold text-green-700 bg-green-50 px-2 py-0.5 rounded">${item.price}</span>
                                ${item.cert !== '-' ? '<span class="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded">' + item.cert + '</span>' : ''}
                                <span class="text-xs text-yellow-600">${'\u2B50'.repeat(item.rating)}</span>
                            </div>
                            <p class="text-sm text-gray-600 italic">${item.note}</p>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }).join('');
}

// ============= TIPS & COMMUNITY =============

function loadTips() {
    const safetyDiv = document.getElementById('safety-tips');
    if (safetyDiv) {
        safetyDiv.innerHTML = SAFETY_TIPS.map(tip => `
            <div class="bg-white rounded-lg shadow p-4">
                <h4 class="font-bold flex items-center gap-2 mb-2"><span class="text-2xl">${tip.icon}</span>${tip.title}</h4>
                <ul class="text-sm text-gray-700 space-y-1">${tip.tips.map(t => '<li>\u2022 ' + t + '</li>').join('')}</ul>
            </div>
        `).join('');
    }
    const maintDiv = document.getElementById('maintenance-tips');
    if (maintDiv) {
        maintDiv.innerHTML = MAINTENANCE_TIPS.map(tip => `
            <div class="bg-white rounded-lg shadow p-4">
                <h4 class="font-bold flex items-center gap-2 mb-2"><span class="text-2xl">${tip.icon}</span>${tip.title}</h4>
                <ul class="text-sm text-gray-700 space-y-1">${tip.tasks.map(t => '<li>\u2022 ' + t + '</li>').join('')}</ul>
            </div>
        `).join('');
    }
    const storiesDiv = document.getElementById('community-stories');
    if (storiesDiv) {
        storiesDiv.innerHTML = COMMUNITY_STORIES.map(story => `
            <div class="bg-gray-50 rounded-lg p-5">
                <h4 class="font-bold text-lg mb-1">${story.title}</h4>
                <p class="text-xs text-purple-600 mb-2">by ${story.author} \u2022 ${story.terrain} \u2022 \u2764\uFE0F ${story.likes}</p>
                <p class="text-sm text-gray-700">${story.excerpt}</p>
            </div>
        `).join('');
    }
}

// ============= PHOTO SPOTS =============

function loadPhotos() {
    filterPhotos('all');
}

function filterPhotos(region) {
    const photosDiv = document.getElementById('photos-container');
    if (!photosDiv) return;
    const filtered = region === 'all' ? PHOTO_LOCATIONS : PHOTO_LOCATIONS.filter(p => p.region === region);
    photosDiv.innerHTML = filtered.length ? filtered.map(photo => `
        <div class="bg-white rounded-lg shadow overflow-hidden card-hover">
            <img src="${photo.photoUrl}" alt="${photo.name}" class="w-full h-40 object-cover" onerror="this.src='https://via.placeholder.com/400x300?text=${encodeURIComponent(photo.name)}'">
            <div class="p-4">
                <h4 class="font-bold">${photo.name}</h4>
                <p class="text-xs text-gray-600">${photo.location}</p>
                <p class="text-xs text-gray-500 mt-1">${photo.description}</p>
                <p class="text-xs text-purple-600 mt-1">Best: ${photo.bestTime}</p>
            </div>
        </div>
    `).join('') : '<p class="text-gray-500 col-span-full text-center py-8">No photos found for this region.</p>';
    // Update filter button styles
    document.querySelectorAll('#photo-filters .filter-btn').forEach(btn => {
        const isActive = btn.getAttribute('onclick') === "filterPhotos('" + region + "')";
        btn.className = 'filter-btn px-4 py-2 rounded-full ' + (isActive ? 'bg-purple-600 text-white' : 'bg-gray-200 hover:bg-purple-600 hover:text-white');
    });
}

// ============= VENDORS =============

function loadVendors() {
    filterVendors('all');
    renderBikerWebsites('all');
}

function renderBikerWebsites(category) {
    const container = document.getElementById('websites-container');
    if (!container) return;
    const filtered = category === 'all' ? BIKER_WEBSITES : BIKER_WEBSITES.filter(w => w.category === category);
    const catColors = {
        'Gear & Apparel': { bg: 'bg-blue-50', border: 'border-blue-200', icon: 'fa-tshirt', iconColor: 'text-blue-600' },
        'News & Reviews': { bg: 'bg-green-50', border: 'border-green-200', icon: 'fa-newspaper', iconColor: 'text-green-600' },
        'Community': { bg: 'bg-orange-50', border: 'border-orange-200', icon: 'fa-users', iconColor: 'text-orange-600' },
        'Social & Dating': { bg: 'bg-pink-50', border: 'border-pink-200', icon: 'fa-heart', iconColor: 'text-pink-600' }
    };
    container.innerHTML = filtered.map(site => {
        const c = catColors[site.category] || { bg: 'bg-gray-50', border: 'border-gray-200', icon: 'fa-globe', iconColor: 'text-gray-600' };
        return `
        <div class="${c.bg} border ${c.border} rounded-lg p-5 card-hover">
            <div class="flex items-start justify-between mb-3">
                <div class="flex items-center gap-3">
                    <i class="fas ${c.icon} ${c.iconColor} text-xl"></i>
                    <div>
                        <h4 class="font-bold text-lg">${site.name}</h4>
                        <span class="text-xs text-gray-500">${site.category}</span>
                    </div>
                </div>
                ${site.recommended ? '<span class="px-2 py-1 bg-green-600 text-white text-xs rounded-full font-bold">Recommended</span>' : ''}
            </div>
            <p class="text-sm text-gray-600 mb-4">${site.description}</p>
            <a href="${site.url}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-900 text-sm transition-colors">
                <i class="fas fa-external-link-alt"></i> Visit Website
            </a>
        </div>`;
    }).join('');
    // Update filter styles
    document.querySelectorAll('#website-filters .filter-btn').forEach(btn => {
        const isActive = btn.getAttribute('onclick') === "renderBikerWebsites('" + category + "')";
        btn.className = 'filter-btn px-4 py-2 rounded-full ' + (isActive ? 'bg-gray-800 text-white' : 'bg-gray-200 hover:bg-gray-800 hover:text-white');
    });
}

function filterVendors(type) {
    const vendDiv = document.getElementById('vendors-container');
    if (!vendDiv) return;
    const filtered = type === 'all' ? VENDOR_GEAR : VENDOR_GEAR.filter(v => v.type === type);
    vendDiv.innerHTML = filtered.length ? filtered.map(vendor => `
        <div class="bg-white rounded-lg shadow-lg p-6 card-hover">
            <div class="text-4xl mb-3">${vendor.logo}</div>
            <h3 class="font-bold text-xl mb-1">${vendor.name}</h3>
            <span class="inline-block px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full mb-3">${vendor.type}</span>
            <p class="text-sm text-gray-600 mb-4">${vendor.description}</p>
            <div class="border-t pt-3 space-y-2">
                <p class="text-xs font-semibold text-gray-500 uppercase">Pricing</p>
                ${Object.entries(vendor.pricing).map(([k, v]) => '<p class="text-sm"><strong>' + k + ':</strong> ' + v + '</p>').join('')}
            </div>
        </div>
    `).join('') : '<p class="text-gray-500 col-span-full text-center py-8">No vendors match this filter.</p>';
    // Update filter button styles
    document.querySelectorAll('#vendor-filters .filter-btn').forEach(btn => {
        const isActive = btn.getAttribute('onclick') === "filterVendors('" + type + "')";
        btn.className = 'filter-btn px-4 py-2 rounded-full ' + (isActive ? 'bg-purple-600 text-white' : 'bg-gray-200 hover:bg-purple-600 hover:text-white');
    });
}

// ============= EVENTS =============

function loadEvents() {
    // Stats bar
    const statsDiv = document.getElementById('events-stats');
    if (statsDiv) {
        const categories = [...new Set(BIKE_EVENTS.map(e => e.category))];
        const highlighted = BIKE_EVENTS.filter(e => e.highlight).length;
        const withDates = BIKE_EVENTS.filter(e => !e.date.includes('Year-round') && !e.date.includes('season')).length;
        statsDiv.innerHTML = `
            <div class="bg-white rounded-lg shadow p-4 text-center">
                <div class="text-3xl font-bold text-red-500">${BIKE_EVENTS.length}</div>
                <div class="text-xs text-gray-500">Total Events</div>
            </div>
            <div class="bg-white rounded-lg shadow p-4 text-center">
                <div class="text-3xl font-bold text-orange-500">${highlighted}</div>
                <div class="text-xs text-gray-500">Must Attend</div>
            </div>
            <div class="bg-white rounded-lg shadow p-4 text-center">
                <div class="text-3xl font-bold text-purple-500">${categories.length}</div>
                <div class="text-xs text-gray-500">Categories</div>
            </div>
            <div class="bg-white rounded-lg shadow p-4 text-center">
                <div class="text-3xl font-bold text-blue-500">${withDates}</div>
                <div class="text-xs text-gray-500">Scheduled Dates</div>
            </div>
        `;
    }
    // Featured events
    const featuredDiv = document.getElementById('featured-events');
    if (featuredDiv) {
        const featured = BIKE_EVENTS.filter(e => e.highlight);
        featuredDiv.innerHTML = `
            <h3 class="text-xl font-bold mb-4"><i class="fas fa-star text-yellow-500"></i> Featured Events</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                ${featured.map(ev => `
                    <div class="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl shadow-lg p-6 border-l-4 border-red-500 card-hover">
                        <span class="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-bold">&#11088; Must Attend</span>
                        <h4 class="font-bold text-lg mt-3 mb-2">${ev.name}</h4>
                        <div class="flex flex-wrap gap-3 text-sm text-gray-600 mb-3">
                            <span><i class="fas fa-calendar-alt text-red-400"></i> ${ev.date}</span>
                            <span><i class="fas fa-map-marker-alt text-red-400"></i> ${ev.location}</span>
                        </div>
                        <p class="text-sm text-gray-700 mb-3">${ev.description}</p>
                        ${ev.url ? `<a href="${ev.url}" target="_blank" class="text-red-600 text-sm font-semibold hover:underline"><i class="fas fa-external-link-alt"></i> Visit Website</a>` : ''}
                    </div>
                `).join('')}
            </div>
        `;
    }
    filterEvents('all');
}

function filterEvents(category) {
    const container = document.getElementById('events-container');
    if (!container) return;
    const catIcons = { 'Festival': 'fa-fire text-orange-500', 'Skill Event': 'fa-cogs text-blue-500', 'Community Ride': 'fa-users text-green-500', 'Stunt Event': 'fa-bolt text-yellow-500', 'Expo': 'fa-building text-purple-500', 'Racing': 'fa-flag-checkered text-red-500', 'Adventure Ride': 'fa-mountain text-teal-500' };
    const catColors = { 'Festival': 'bg-orange-100 text-orange-700', 'Skill Event': 'bg-blue-100 text-blue-700', 'Community Ride': 'bg-green-100 text-green-700', 'Stunt Event': 'bg-yellow-100 text-yellow-700', 'Expo': 'bg-purple-100 text-purple-700', 'Racing': 'bg-red-100 text-red-700', 'Adventure Ride': 'bg-teal-100 text-teal-700' };
    const filtered = category === 'all' ? BIKE_EVENTS : BIKE_EVENTS.filter(e => e.category === category);
    container.innerHTML = filtered.map(ev => `
        <div class="bg-white rounded-xl shadow-md p-5 card-hover border border-gray-100 ${ev.highlight ? 'ring-2 ring-red-200' : ''}">
            <div class="flex items-start justify-between mb-3">
                <div class="flex items-center gap-2">
                    <i class="fas ${catIcons[ev.category] || 'fa-calendar text-gray-500'} text-lg"></i>
                    <span class="px-2 py-0.5 ${catColors[ev.category] || 'bg-gray-100 text-gray-700'} text-xs rounded-full font-semibold">${ev.category}</span>
                </div>
                ${ev.highlight ? '<span class="px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full font-bold">&#11088;</span>' : ''}
            </div>
            <h4 class="font-bold text-lg mb-2">${ev.name}</h4>
            <div class="flex flex-wrap gap-3 text-sm text-gray-500 mb-3">
                <span><i class="fas fa-calendar-alt"></i> ${ev.date}</span>
                <span><i class="fas fa-map-marker-alt"></i> ${ev.location}</span>
            </div>
            <p class="text-sm text-gray-600 mb-3">${ev.description}</p>
            ${ev.url ? `<a href="${ev.url}" target="_blank" class="inline-flex items-center gap-1 text-red-600 text-sm font-semibold hover:underline"><i class="fas fa-external-link-alt"></i> Event Website</a>` : ''}
        </div>
    `).join('');
}

// ============= YOUTUBERS =============

function loadYoutubers() {
    filterYoutubers('all');
}

function filterYoutubers(category) {
    const container = document.getElementById('youtubers-container');
    if (!container) return;
    const filtered = category === 'all' ? YOUTUBE_CHANNELS : YOUTUBE_CHANNELS.filter(c => c.category === category);
    const categoryColors = {
        'Vlogs & Lifestyle': 'bg-blue-100 text-blue-800',
        'Reviews': 'bg-green-100 text-green-800',
        'Reviews & Commentary': 'bg-green-100 text-green-800',
        'Travel & Touring': 'bg-orange-100 text-orange-800',
        'Reviews & Customs': 'bg-teal-100 text-teal-800',
        'Reviews & Touring': 'bg-teal-100 text-teal-800',
        'International Vlogs': 'bg-purple-100 text-purple-800',
        'Travel & Adventure': 'bg-orange-100 text-orange-800',
        'Shorts & Edits': 'bg-pink-100 text-pink-800',
        'Vlogs & Superbikes': 'bg-red-100 text-red-800',
        'DIY & Modifications': 'bg-yellow-100 text-yellow-800',
        'Vlogs & Touring': 'bg-blue-100 text-blue-800',
        'Cinematic Vlogs': 'bg-indigo-100 text-indigo-800',
        'Reviews & Info': 'bg-green-100 text-green-800',
        'Technical Reviews': 'bg-gray-100 text-gray-800',
        'Hero Motorcycles': 'bg-red-100 text-red-800',
        'Couple Touring': 'bg-pink-100 text-pink-800',
        'International Solo': 'bg-purple-100 text-purple-800',
        'Shorts & Tips': 'bg-pink-100 text-pink-800'
    };
    container.innerHTML = filtered.map(ch => `
        <div class="bg-white rounded-lg shadow-lg p-6 card-hover">
            <div class="flex items-start justify-between mb-3">
                <h3 class="font-bold text-lg">${ch.name}</h3>
                <span class="text-xs px-2 py-1 bg-red-500 text-white rounded-full whitespace-nowrap">${ch.highlight}</span>
            </div>
            <span class="inline-block px-2 py-1 ${categoryColors[ch.category] || 'bg-gray-100 text-gray-800'} text-xs rounded-full mb-3">${ch.category}</span>
            <p class="text-sm text-gray-600 mb-4">${ch.description}</p>
            <a href="https://www.youtube.com/${ch.channel}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm">
                <i class="fab fa-youtube"></i> Watch on YouTube
            </a>
        </div>
    `).join('');
    // Update filter button styles
    document.querySelectorAll('#youtuber-filters .filter-btn').forEach(btn => {
        const isActive = btn.getAttribute('onclick') === "filterYoutubers('" + category + "')" ||
                         (category === 'all' && btn.textContent.trim() === 'All');
        btn.className = 'filter-btn px-4 py-2 rounded-full ' + (isActive ? 'bg-red-600 text-white' : 'bg-gray-200 hover:bg-red-600 hover:text-white');
    });
}

// ============= WEATHER MODAL =============

async function getCityWeather(city, lat, lon) {
    const modal = document.getElementById('weather-modal');
    const details = document.getElementById('weather-details');
    if (!modal || !details) return;
    details.innerHTML = '<p class="text-gray-500">Loading weather for ' + city + '...</p>';
    modal.classList.add('active');
    try {
        const res = await fetch(API_BASE + '/weather/' + encodeURIComponent(city) + '?lat=' + lat + '&lon=' + lon);
        if (res.ok) {
            const data = await res.json();
            const w = data.weather || data;
            details.innerHTML = '<div class="space-y-3">' +
                '<h4 class="text-xl font-bold">' + city + '</h4>' +
                '<p class="text-3xl">' + (w.temperature || w.temp || '--') + '\u00B0C</p>' +
                '<p class="text-gray-600">' + (w.description || w.condition || 'N/A') + '</p>' +
                '<p class="text-sm">Humidity: ' + (w.humidity || '--') + '%</p>' +
                '<p class="text-sm">Wind: ' + (w.wind_speed || w.wind || '--') + ' km/h</p>' +
                (w.bci_score ? '<p class="text-sm font-semibold text-green-600">Bike Comfort Index: ' + w.bci_score + '/100</p>' : '') +
                '</div>';
            return;
        }
    } catch (e) {}
    // Fallback
    details.innerHTML = '<div class="space-y-3">' +
        '<h4 class="text-xl font-bold">' + city + '</h4>' +
        '<p class="text-gray-500">Weather data unavailable. The API server may not be running on port 8001.</p>' +
        '<p class="text-sm text-gray-400">Coordinates: ' + lat + ', ' + lon + '</p>' +
        '</div>';
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
}

// ============= INIT =============
// DOMContentLoaded already handled above
