// ============= DEBUG SCRIPT FOR INTERMEDIATE STOPS =============
// Tests the intermediate stops generation for specific routes

function debugIntermediateStops(fromCity, toCity) {
    console.log('\n' + '='.repeat(80));
    console.log(`DEBUG: Testing Intermediate Stops for ${fromCity} → ${toCity}`);
    console.log('='.repeat(80));
    
    // Step 1: Check if cities exist in database
    const fromDest = POPULAR_DESTINATIONS.find(d => d.city.toLowerCase() === fromCity.toLowerCase());
    const toDest = POPULAR_DESTINATIONS.find(d => d.city.toLowerCase() === toCity.toLowerCase());
    
    console.log('Step 1: City Database Check');
    if (fromDest) {
        console.log(`✓ Source Found: ${fromDest.city} at (${fromDest.lat}, ${fromDest.lon})`);
    } else {
        console.log(`✗ Source NOT Found: "${fromCity}"`);
        console.log('Available cities:', POPULAR_DESTINATIONS.map(d => d.city).slice(0, 20).join(', ') + '...');
        return;
    }
    
    if (toDest) {
        console.log(`✓ Destination Found: ${toDest.city} at (${toDest.lat}, ${toDest.lon})`);
    } else {
        console.log(`✗ Destination NOT Found: "${toCity}"`);
        return;
    }
    
    // Step 2: Calculate route vector
    console.log('\nStep 2: Route Vector Calculation');
    const vectorLat = toDest.lat - fromDest.lat;
    const vectorLon = toDest.lon - fromDest.lon;
    const vectorMagn = Math.sqrt(vectorLat * vectorLat + vectorLon * vectorLon);
    const totalRouteKm = vectorMagn * 111 * 1.3;
    
    console.log(`Vector (lat, lon): (${vectorLat.toFixed(4)}, ${vectorLon.toFixed(4)})`);
    console.log(`Vector Magnitude: ${vectorMagn.toFixed(4)} degrees`);
    console.log(`Total Route Distance: ${Math.round(totalRouteKm)} km`);
    
    // Step 3: Determine allowed perpendicular distance
    console.log('\nStep 3: Threshold Determination');
    let allowedPerpDist;
    if (totalRouteKm < 300) allowedPerpDist = 0.12;
    else if (totalRouteKm < 800) allowedPerpDist = 0.20;
    else allowedPerpDist = 0.30;
    
    console.log(`Allowed Perpendicular Distance: ${allowedPerpDist} degrees (≈ ${Math.round(allowedPerpDist * 111)} km)`);
    
    // Step 4: Determine expected number of stops
    let numStops;
    if (totalRouteKm < 300) numStops = 2;
    else if (totalRouteKm < 600) numStops = 3;
    else if (totalRouteKm < 1200) numStops = 4;
    else numStops = 6;
    
    console.log(`Expected Number of Stops: ${numStops}`);
    
    // Step 5: Analyze all candidate cities
    console.log(`\nStep 5: Analyzing ${POPULAR_DESTINATIONS.length} Cities...`);
    
    const unitLat = vectorLat / vectorMagn;
    const unitLon = vectorLon / vectorMagn;
    
    const allDests = POPULAR_DESTINATIONS.filter(d => 
        d.city.toLowerCase() !== fromCity.toLowerCase() && 
        d.city.toLowerCase() !== toCity.toLowerCase()
    );
    
    console.log(`Candidates (excluding source/destination): ${allDests.length}`);
    
    const candidateStops = allDests.map(city => {
        const cityVecLat = city.lat - fromDest.lat;
        const cityVecLon = city.lon - fromDest.lon;
        const projection = (cityVecLat * unitLat + cityVecLon * unitLon);
        const perpDist = Math.abs(cityVecLat * unitLon - cityVecLon * unitLat);
        const distFromSourceKm = projection * 111 * 1.3;
        const positionRatio = projection / vectorMagn;
        const perpDistKm = perpDist * 111;
        
        const isOnPath = projection > 0 && projection < vectorMagn && perpDist < allowedPerpDist;
        const notTooClose = positionRatio > 0.1 && positionRatio < 0.9;
        
        let score = 0;
        if (isOnPath && notTooClose) {
            score = 100 - (perpDistKm * 2);
            score += (50 * Math.sin(positionRatio * Math.PI));
        }
        
        return {
            city,
            distFromSourceKm,
            perpDistKm,
            positionRatio,
            score,
            isViable: isOnPath && notTooClose,
            DEBUG: {
                projection,
                perpDist,
                isOnPath,
                notTooClose
            }
        };
    });
    
    // Step 6: Filter viable stops
    const viableStops = candidateStops.filter(c => c.isViable);
    console.log(`Viable Stops Found: ${viableStops.length}`);
    
    if (viableStops.length > 0) {
        console.log('\nTop 10 Viable Stops (by score):');
        viableStops
            .sort((a, b) => b.score - a.score)
            .slice(0, 10)
            .forEach((stop, idx) => {
                console.log(`  ${idx + 1}. ${stop.city.city.padEnd(20)} | Score: ${stop.score.toFixed(2)} | Distance: ${Math.round(stop.distFromSourceKm)} km | Perp: ${stop.perpDistKm.toFixed(1)} km | Position: ${(stop.positionRatio * 100).toFixed(0)}%`);
            });
    } else {
        console.log('⚠ No viable stops found - checking why...');
        
        // Find closest cities
        const closest = candidateStops
            .filter(c => c.DEBUG.projection > 0 && c.DEBUG.projection < vectorMagn)
            .sort((a, b) => a.perpDistKm - b.perpDistKm)
            .slice(0, 5);
        
        if (closest.length > 0) {
            console.log('Closest cities (but rejected by threshold):');
            closest.forEach(stop => {
                console.log(`  - ${stop.city.city}: Perp Distance ${stop.perpDistKm.toFixed(1)} km (threshold: ${Math.round(allowedPerpDist * 111)} km) | Position: ${(stop.positionRatio * 100).toFixed(0)}%`);
            });
        }
    }
    
    // Step 7: Get final stops
    console.log('\nStep 7: Calling getIntermediateStops()...');
    const finalStops = getIntermediateStops(fromCity, toCity);
    
    console.log(`Result: ${finalStops.length} stops`);
    if (finalStops.length > 0) {
        finalStops.forEach((stop, idx) => {
            console.log(`  ${idx + 1}. ${stop.name} - ${stop.distance}, ${stop.duration} (${stop.type})`);
            console.log(`     → ${stop.highlight}`);
        });
    }
    
    console.log('='.repeat(80) + '\n');
    
    return finalStops;
}

// Quick test function
function quickTestRoutes() {
    const testRoutes = [
        ['Delhi', 'Ahmedabad'],
        ['Mumbai', 'Bangalore'],
        ['Ahmedabad', 'Alleppey'],
        ['Delhi', 'Kochi'],
        ['Bangalore', 'Ooty'],
    ];
    
    console.log('\n' + '╔' + '═'.repeat(78) + '╗');
    console.log('║' + ' '.repeat(20) + 'QUICK INTERMEDIATE STOPS TEST' + ' '.repeat(28) + '║');
    console.log('╚' + '═'.repeat(78) + '╝\n');
    
    for (const [from, to] of testRoutes) {
        const stops = debugIntermediateStops(from, to);
    }
}

// Export for console
window.debugIntermediateStops = debugIntermediateStops;
window.quickTestRoutes = quickTestRoutes;

console.log('✓ Debug Script Loaded');
console.log('Usage:');
console.log('  debugIntermediateStops("Delhi", "Mumbai")');
console.log('  quickTestRoutes()');
