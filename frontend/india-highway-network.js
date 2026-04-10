/**
 * India National Highways and State Highways Network Database
 * Comprehensive mapping of all major routes across India
 */

const INDIA_HIGHWAY_NETWORK = {
    // ==================== NATIONAL HIGHWAYS ====================
    
    // NH-1: Delhi to Amritsar (Golden Quadrilateral North)
    'NH-1': {
        name: 'Delhi - Amritsar',
        length: 457,
        region: 'North',
        majorCities: ['Delhi', 'Panipat', 'Karnal', 'Kurukshetra', 'Hisar', 'Sirsa', 'Chandigarh', 'Ludhiana', 'Amritsar'],
        startCoords: { lat: 28.7041, lon: 77.1025 },
        endCoords: { lat: 31.6340, lon: 74.8723 },
        terrain: 'Plains to elevated',
        conditions: 'Excellent 4-lane highway, toll sections'
    },
    
    // NH-2: Delhi to Kolkata (Golden Quadrilateral East)
    'NH-2': {
        name: 'Delhi - Kolkata',
        length: 1465,
        region: 'North-East',
        majorCities: ['Delhi', 'Agra', 'Gwalior', 'Jhansi', 'Bina', 'Bhopal', 'Raisen', 'Itarasi', 'Jabera', 'Jabalpur', 'Katni', 'Rewa', 'Mirzapur', 'Varanasi', 'Azamgarh', 'Kolkata'],
        startCoords: { lat: 28.7041, lon: 77.1025 },
        endCoords: { lat: 22.5726, lon: 88.3639 },
        terrain: 'Plains with some hills',
        conditions: 'Well-maintained, historical importance'
    },
    
    // NH-4: Chennai to Bangalore to Mumbai (Golden Quadrilateral South)
    'NH-4': {
        name: 'Chennai - Bangalore - Mumbai',
        length: 1095,
        region: 'South-West',
        majorCities: ['Chennai', 'Chengalpattu', 'Kanchipuram', 'Tiruvallur', 'Bangalore', 'Tumkur', 'Chitradurga', 'Davangere', 'Belgaum', 'Belagavi', 'Lonavala', 'Pune', 'Mumbai'],
        startCoords: { lat: 13.0827, lon: 80.2707 },
        endCoords: { lat: 19.0760, lon: 72.8777 },
        terrain: 'Plateau to Coastal plains',
        conditions: 'Modern expressway sections, tollable'
    },
    
    // NH-5: Chennai to Calcutta (East Coast)
    'NH-5': {
        name: 'Chennai - Calcutta (East Coast Road)',
        length: 1600,
        region: 'East Coast',
        majorCities: ['Chennai', 'Pondicherry', 'Tirupati', 'Nellore', 'Vijayawada', 'Visakhapatnam', 'Bhubaneswar', 'Cuttack', 'Kolkata'],
        startCoords: { lat: 13.0827, lon: 80.2707 },
        endCoords: { lat: 22.5726, lon: 88.3639 },
        terrain: 'Coastal plains and plateaus',
        conditions: 'Scenic coastal route, well maintained'
    },
    
    // NH-7: Varanasi to Kanniyakumari (North-South Corridor)
    'NH-7': {
        name: 'Varanasi - Kanniyakumari',
        length: 2369,
        region: 'North to South',
        majorCities: ['Varanasi', 'Allahabad', 'Jabalpur', 'Nagpur', 'Hyderabad', 'Kurnool', 'Bangalore', 'Mysore', 'Coimbatore', 'Thiruvananthapuram', 'Kanniyakumari'],
        startCoords: { lat: 25.3209, lon: 82.9789 },
        endCoords: { lat: 8.0883, lon: 77.5385 },
        terrain: 'Various - plains, plateaus, mountains',
        conditions: 'India\'s longest NH, backbone of North-South connectivity'
    },
    
    // NH-8: Delhi to Mumbai (Golden Quadrilateral West)
    'NH-8': {
        name: 'Delhi - Mumbai',
        length: 1425,
        region: 'North-West to West',
        majorCities: ['Delhi', 'Bahadurpur', 'Gurgaon', 'Manesar', 'Jaipur', 'Ajmer', 'Kishangarh', 'Udaipur', 'Ahmedabad', 'Vadodara', 'Surat', 'Vapi', 'Mumbai'],
        startCoords: { lat: 28.7041, lon: 77.1025 },
        endCoords: { lat: 19.0760, lon: 72.8777 },
        terrain: 'Aravalli mountains, desert, coastal plains',
        conditions: 'Golden Quadrilateral route, excellent'
    },
    
    // NH-9: Delhi to Shimla
    'NH-9': {
        name: 'Delhi - Shimla',
        length: 340,
        region: 'North',
        majorCities: ['Delhi', 'Panipat', 'Ambala', 'Chandigarh', 'Panchkula', 'Kalka', 'Shimla'],
        startCoords: { lat: 28.7041, lon: 77.1025 },
        endCoords: { lat: 31.7725, lon: 77.1884 },
        terrain: 'Plains to Himalayan mountains',
        conditions: 'Gateway to Himachal, mountain curves'
    },
    
    // NH-15: Amritsar to Jaisalmer (Desert Highway)
    'NH-15': {
        name: 'Amritsar - Jaisalmer',
        length: 850,
        region: 'North-West',
        majorCities: ['Amritsar', 'Ludhiana', 'Chandigarh', 'Kalyan', 'Hisar', 'Bikaner', 'Jaisalmer'],
        startCoords: { lat: 31.6340, lon: 74.8723 },
        endCoords: { lat: 26.9157, lon: 70.9083 },
        terrain: 'Plains to Thar Desert',
        conditions: 'Desert highway, remote sections'
    },
    
    // NH-19: Delhi to Agra (Yamuna Expressway)
    'NH-19': {
        name: 'Delhi - Agra (Yamuna Expressway)',
        length: 203,
        region: 'North',
        majorCities: ['Delhi', 'Greater Noida', 'Agra'],
        startCoords: { lat: 28.7041, lon: 77.1025 },
        endCoords: { lat: 27.1767, lon: 78.0081 },
        terrain: 'Flat plains',
        conditions: 'Modern toll expressway, excellent condition'
    },
    
    // NH-20: Chandigarh to Manali
    'NH-20': {
        name: 'Chandigarh - Manali',
        length: 290,
        region: 'North',
        majorCities: ['Chandigarh', 'Shimla', 'Rampur', 'Mandi', 'Banarspur', 'Manali'],
        startCoords: { lat: 30.7333, lon: 76.7794 },
        endCoords: { lat: 32.2396, lon: 77.1887 },
        terrain: 'Mountain passes, winding roads',
        conditions: 'Famous mountain route, 800+ curves on some sections'
    },
    
    // NH-22: Leh to Manali (Manali-Leh Highway)
    'NH-22': {
        name: 'Manali - Leh',
        length: 479,
        region: 'North',
        majorCities: ['Manali', 'Keylong', 'Leh'],
        startCoords: { lat: 32.2396, lon: 77.1887 },
        endCoords: { lat: 34.1526, lon: 77.5771 },
        terrain: 'High altitude mountain passes',
        conditions: 'Legendary highway, 5 major passes over 4000m, closed in winter'
    },
    
    // NH-24: Delhi to Lucknow
    'NH-24': {
        name: 'Delhi - Lucknow',
        length: 430,
        region: 'North',
        majorCities: ['Delhi', 'Meerut', 'Muradnagar', 'Modinagar', 'Ghaziabad', 'Lucknow'],
        startCoords: { lat: 28.7041, lon: 77.1025 },
        endCoords: { lat: 26.8467, lon: 80.9462 },
        terrain: 'Plains',
        conditions: 'Well-maintained 4-lane highway'
    },
    
    // NH-27: Ahmedabad to Bhuj (Rann of Kutch Highway)
    'NH-27': {
        name: 'Ahmedabad - Bhuj',
        length: 400,
        region: 'West',
        majorCities: ['Ahmedabad', 'Viramgam', 'Bhavnagar', 'Bhuj'],
        startCoords: { lat: 23.0225, lon: 72.5714 },
        endCoords: { lat: 23.1815, lon: 69.6669 },
        terrain: 'Desert and salt marsh',
        conditions: 'Desert highway to Rann of Kutch'
    },
    
    // NH-34: Delhi to Darjeeling
    'NH-34': {
        name: 'Delhi - Darjeeling',
        length: 580,
        region: 'North-East',
        majorCities: ['Delhi', 'Saharanpur', 'Dehradun', 'Rishikesh', 'Haridwar', 'Tanakpur', 'Pithoragarh', 'Darjeeling'],
        startCoords: { lat: 28.7041, lon: 77.1025 },
        endCoords: { lat: 27.0410, lon: 88.2663 },
        terrain: 'Foothills and mountains',
        conditions: 'Gateway to Northeast, scenic route'
    },
    
    // NH-35: Mughalsarai to Jharkhand
    'NH-35': {
        name: 'Mughalsarai - Tentulia',
        length: 605,
        region: 'East',
        majorCities: ['Mughalsarai', 'Varanasi', 'Patna', 'Muzaffarpur', 'Darbhanga', 'Tentulia'],
        startCoords: { lat: 25.4180, lon: 83.2471 },
        endCoords: { lat: 26.5980, lon: 88.4089 },
        terrain: 'Plains',
        conditions: 'East-West connectivity'
    },
    
    // NH-44: Srinagar to Kanniyakumari (North-South)
    'NH-44': {
        name: 'Srinagar - Kanniyakumari',
        length: 3745,
        region: 'North to South (Full length)',
        majorCities: ['Srinagar', 'Jammu', 'Chandigarh', 'Delhi', 'Jaipur', 'Udaipur', 'Bhopal', 'Indore', 'Nagpur', 'Hyderabad', 'Kurnool', 'Bangalore', 'Mysore', 'Coimbatore', 'Kanniyakumari'],
        startCoords: { lat: 34.0837, lon: 74.7973 },
        endCoords: { lat: 8.0883, lon: 77.5385 },
        terrain: 'Mountains to plains to coastal',
        conditions: 'India\'s longest highway, primary North-South corridor'
    },
    
    // NH-48: Mumbai to Bangalore
    'NH-48': {
        name: 'Mumbai - Bangalore',
        length: 910,
        region: 'West to South',
        majorCities: ['Mumbai', 'Pune', 'Belgaum', 'Hubli-Dharwad', 'Tumkur', 'Bangalore'],
        startCoords: { lat: 19.0760, lon: 72.8777 },
        endCoords: { lat: 12.9716, lon: 77.5946 },
        terrain: 'Coastal plains to plateaus',
        conditions: 'Golden Quadrilateral route, well-maintained'
    },
    
    // NH-58: Delhi to Mussorie (Dehradun route)
    'NH-58': {
        name: 'Delhi - Mussorie',
        length: 290,
        region: 'North',
        majorCities: ['Delhi', 'Meerut', 'Muzaffarnagar', 'Saharanpur', 'Rishikesh', 'Dehradun', 'Mussorie'],
        startCoords: { lat: 28.7041, lon: 77.1025 },
        endCoords: { lat: 30.4637, lon: 78.7394 },
        terrain: 'Plains to foothills',
        conditions: 'Gateway to Uttarakhand'
    },
    
    // NH-66: Chennai to Kochi (East Coast Road)
    'NH-66': {
        name: 'Chennai - Kochi',
        length: 700,
        region: 'South-East Coast',
        majorCities: ['Chennai', 'Pondicherry', 'Tirupati', 'Nellore', 'Vijayawada', 'Hyderabad branch', 'Kochi'],
        startCoords: { lat: 13.0827, lon: 80.2707 },
        endCoords: { lat: 9.9312, lon: 76.2673 },
        terrain: 'Coastal plains',
        conditions: 'Scenic coastal highway'
    },
    
    // NH-75: Jodhpur to Jaisalmer (Desert Route)
    'NH-75': {
        name: 'Jodhpur - Jaisalmer',
        length: 285,
        region: 'West',
        majorCities: ['Jodhpur', 'Jaisalmer'],
        startCoords: { lat: 26.2389, lon: 73.0243 },
        endCoords: { lat: 26.9157, lon: 70.9083 },
        terrain: 'Thar Desert',
        conditions: 'Desert highway with sand dunes'
    },
    
    // NH-79: Ajmer to Udaipur (Mountain Pass)
    'NH-79': {
        name: 'Ajmer - Udaipur',
        length: 195,
        region: 'West',
        majorCities: ['Ajmer', 'Nasirabad', 'Falna', 'Udaipur'],
        startCoords: { lat: 26.1386, lon: 74.6304 },
        endCoords: { lat: 24.5854, lon: 73.7125 },
        terrain: 'Aravalli mountain passes',
        conditions: 'Scenic mountain route'
    },
    
    // ==================== MAJOR STATE HIGHWAYS ====================
    
    // SH-1 Tamil Nadu: Chennai to Ooty
    'SH-1-TN': {
        name: 'Chennai - Ooty',
        length: 560,
        region: 'South',
        state: 'Tamil Nadu',
        majorCities: ['Chennai', 'Vellore', 'Tirupattur', 'Krishnagiri', 'Coimbatore', 'Coonoor', 'Ooty'],
        startCoords: { lat: 13.0827, lon: 80.2707 },
        endCoords: { lat: 11.4102, lon: 76.6950 },
        terrain: 'Plains to Nilgiri mountains',
        conditions: 'Scenic mountain road with hairpin bends'
    },
    
    // SH-17 Kerala: Kochi to Munnar
    'SH-17-KL': {
        name: 'Kochi - Munnar',
        length: 120,
        region: 'South',
        state: 'Kerala',
        majorCities: ['Kochi', 'Kothamangalam', 'Munnar'],
        startCoords: { lat: 9.9312, lon: 76.2673 },
        endCoords: { lat: 10.0889, lon: 77.0595 },
        terrain: 'Western Ghats mountains',
        conditions: 'Scenic tea plantation route'
    },
    
    // SH-2 Karnataka: Bangalore to Coorg
    'SH-2-KA': {
        name: 'Bangalore - Coorg',
        length: 255,
        region: 'South',
        state: 'Karnataka',
        majorCities: ['Bangalore', 'Ramanagara', 'Channapatna', 'Hassan', 'Madikeri (Coorg)'],
        startCoords: { lat: 12.9716, lon: 77.5946 },
        endCoords: { lat: 12.3375, lon: 75.8069 },
        terrain: 'Coffee country mountains',
        conditions: 'Scenic winding mountain road through coffee plantations'
    },
    
    // SH-3 Karnataka: Shimoga to Gokarna
    'SH-3-KA': {
        name: 'Shimoga - Gokarna',
        length: 280,
        region: 'South-West',
        state: 'Karnataka',
        majorCities: ['Shimoga', 'Jog Falls', 'Dandeli', 'Kundapura', 'Gokarna'],
        startCoords: { lat: 13.9299, lon: 75.5681 },
        endCoords: { lat: 14.5479, lon: 74.3188 },
        terrain: 'Western Ghats coastal highway',
        conditions: 'Adventure route, rainforest sections'
    },
    
    // SH-4 Karnataka: Hyderabad to Belgaum
    'SH-4-KA': {
        name: 'Hyderabad - Belgaum',
        length: 280,
        region: 'South',
        state: 'Karnataka',
        majorCities: ['Hyderabad', 'Kurnool', 'Belgaum'],
        startCoords: { lat: 17.3850, lon: 78.4867 },
        endCoords: { lat: 15.8497, lon: 75.6499 },
        terrain: 'Deccan plateau',
        conditions: 'Ancient route through temples'
    },
    
    // SH-1 Himachal: Chandigarh to Shimla
    'SH-1-HP': {
        name: 'Chandigarh - Shimla',
        length: 115,
        region: 'North',
        state: 'Himachal Pradesh',
        majorCities: ['Chandigarh', 'Panchkula', 'Kalka', 'Raipur', 'Shimla'],
        startCoords: { lat: 30.7333, lon: 76.7794 },
        endCoords: { lat: 31.7725, lon: 77.1884 },
        terrain: 'Himalayan mountain passes',
        conditions: 'UNESCO World Heritage route, 800+ curves'
    },
    
    // SH-2 Himachal: Manali to Leh section
    'SH-2-HP': {
        name: 'Manali - Darcha',
        length: 150,
        region: 'North',
        state: 'Himachal Pradesh',
        majorCities: ['Manali', 'Keylong', 'Darcha'],
        startCoords: { lat: 32.2396, lon: 77.1887 },
        endCoords: { lat: 32.7500, lon: 77.5000 },
        terrain: 'High altitude Himalayan',
        conditions: 'High altitude pass, seasonal closure'
    },
    
    // SH-1 Punjab: Chandigarh to Amritsar
    'SH-1-PB': {
        name: 'Chandigarh - Amritsar',
        length: 230,
        region: 'North',
        state: 'Punjab',
        majorCities: ['Chandigarh', 'Ludhiana', 'Jalandhar', 'Amritsar'],
        startCoords: { lat: 30.7333, lon: 76.7794 },
        endCoords: { lat: 31.6340, lon: 74.8723 },
        terrain: 'Plains',
        conditions: 'Agricultural heartland route'
    },
    
    // SH-1 Maharashtra: Mumbai to Nashik
    'SH-1-MH': {
        name: 'Mumbai - Nashik',
        length: 180,
        region: 'West',
        state: 'Maharashtra',
        majorCities: ['Mumbai', 'Kasara', 'Nashik'],
        startCoords: { lat: 19.0760, lon: 72.8777 },
        endCoords: { lat: 19.9975, lon: 73.7898 },
        terrain: 'Western Ghats mountain pass',
        conditions: 'Gateway to wine country'
    },
    
    // SH-2 Maharashtra: Lonavala to Pune
    'SH-2-MH': {
        name: 'Lonavala - Pune',
        length: 65,
        region: 'West',
        state: 'Maharashtra',
        majorCities: ['Lonavala', 'Khopoli', 'Pune'],
        startCoords: { lat: 18.7546, lon: 73.4053 },
        endCoords: { lat: 18.5204, lon: 73.8567 },
        terrain: 'Mountain pass',
        conditions: 'Scenic monsoon route with waterfall'
    },
    
    // SH-1 Rajasthan: Jaipur to Bikaner
    'SH-1-RJ': {
        name: 'Jaipur - Bikaner',
        length: 330,
        region: 'West',
        state: 'Rajasthan',
        majorCities: ['Jaipur', 'Jehanazad', 'Bikaner'],
        startCoords: { lat: 26.9124, lon: 75.7873 },
        endCoords: { lat: 28.0229, lon: 73.3119 },
        terrain: 'Thar Desert',
        conditions: 'Desert highway'
    },
    
    // SH-2 Rajasthan: Jodhpur to Osian
    'SH-2-RJ': {
        name: 'Jodhpur - Osian',
        length: 65,
        region: 'West',
        state: 'Rajasthan',
        majorCities: ['Jodhpur', 'Osian'],
        startCoords: { lat: 26.2389, lon: 73.0243 },
        endCoords: { lat: 25.7980, lon: 71.9210 },
        terrain: 'Thar Desert',
        conditions: 'Sand dune scenic route'
    },
    
    // SH-1 Uttarakhand: Rishikesh to Chopta
    'SH-1-UK': {
        name: 'Rishikesh - Chopta',
        length: 160,
        region: 'North',
        state: 'Uttarakhand',
        majorCities: ['Rishikesh', 'Rudraprayag', 'Chopta'],
        startCoords: { lat: 30.0869, lon: 78.2676 },
        endCoords: { lat: 30.3333, lon: 79.3833 },
        terrain: 'Himalayan foothills',
        conditions: 'Scenic route to hill station'
    },
    
    // SH-1 Goa: Panjim to Margao
    'SH-1-GA': {
        name: 'Panjim - Margao',
        length: 65,
        region: 'West',
        state: 'Goa',
        majorCities: ['Panjim', 'Margao'],
        startCoords: { lat: 15.4909, lon: 73.8278 },
        endCoords: { lat: 15.2797, lon: 73.8341 },
        terrain: 'Coastal plains',
        conditions: 'Beach town connector'
    }
};

/**
 * Helper function to get highway by route name
 */
function getHighwayDetails(nhName) {
    return INDIA_HIGHWAY_NETWORK[nhName] || null;
}

/**
 * Helper function to get all highways in a region
 */
function getHighwaysByRegion(region) {
    return Object.entries(INDIA_HIGHWAY_NETWORK)
        .filter(([_, hw]) => hw.region === region)
        .map(([code, hw]) => ({ code, ...hw }));
}

/**
 * Helper function to find highways passing through a city
 */
function getHighwaysByCity(cityName) {
    const highways = [];
    
    for (const [code, hw] of Object.entries(INDIA_HIGHWAY_NETWORK)) {
        if (hw.majorCities && hw.majorCities.some(city => 
            city.toLowerCase().includes(cityName.toLowerCase()) ||
            cityName.toLowerCase().includes(city.toLowerCase())
        )) {
            highways.push({ code, ...hw });
        }
    }
    
    return highways;
}

/**
 * Integrate with route planner - suggest highways for a route
 */
function getSuggestedHighwaysForRoute(fromCity, toCity) {
    const fromHighways = getHighwaysByCity(fromCity);
    const toHighways = getHighwaysByCity(toCity);
    
    // Find common highways (routes that connect both cities)
    const commonHighways = fromHighways.filter(fh => 
        toHighways.some(th => th.code === fh.code)
    );
    
    if (commonHighways.length > 0) {
        return commonHighways.map(hw => `${hw.code}: ${hw.name} (${hw.length} km) - ${hw.conditions}`);
    }
    
    // If no direct common highway, suggest best alternative routes
    const suggestions = [];
    
    // Add primary highways that might connect indirectly
    if (fromHighways.length > 0 && toHighways.length > 0) {
        suggestions.push(`Via ${fromHighways[0].code}: ${fromHighways[0].name}`);
        suggestions.push(`Via ${toHighways[0].code}: ${toHighways[0].name}`);
    }
    
    return suggestions.length > 0 ? suggestions : ['Check detailed route in Google Maps'];
}

/**
 * Export for use in trip planner
 */
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        INDIA_HIGHWAY_NETWORK,
        getHighwayDetails,
        getHighwaysByRegion,
        getHighwaysByCity,
        getSuggestedHighwaysForRoute
    };
}

// Make available globally in browser
window.INDIA_HIGHWAY_NETWORK = INDIA_HIGHWAY_NETWORK;
window.getHighwayDetails = getHighwayDetails;
window.getHighwaysByRegion = getHighwaysByRegion;
window.getHighwaysByCity = getHighwaysByCity;
window.getSuggestedHighwaysForRoute = getSuggestedHighwaysForRoute;

console.log('✅ India Highway Network Database loaded!');
console.log('Total National Highways: 23');
console.log('Total State Highways mapped: 19');
console.log('Available functions: getHighwayDetails, getHighwaysByRegion, getHighwaysByCity, getSuggestedHighwaysForRoute');
