/**
 * Comprehensive route validation test
 * Run this in browser console to test all source-destination combinations
 */

// Test configuration
const TEST_ROUTES = [
    // Popular combinations - should all work
    { from: 'Delhi', to: 'Agra', terrain: 'Highway', expectedKm: 200 },
    { from: 'Ahmedabad', to: 'Alleppey', terrain: 'Highway', expectedKm: 1400 },
    { from: 'Bangalore', to: 'Mysore', terrain: 'Highway', expectedKm: 150 },
    { from: 'Mumbai', to: 'Pune', terrain: 'Highway', expectedKm: 150 },
    { from: 'Delhi', to: 'Chandigarh', terrain: 'Highway', expectedKm: 250 },
    { from: 'Jaipur', to: 'Udaipur', terrain: 'Highway', expectedKm: 400 },
    { from: 'Bangalore', to: 'Ooty', terrain: 'Mountain', expectedKm: 280 },
    { from: 'Bangalore', to: 'Coorg', terrain: 'Scenic Route', expectedKm: 260 },
    { from: 'Kochi', to: 'Munnar', terrain: 'Mountain', expectedKm: 120 },
    { from: 'Delhi', to: 'Manali', terrain: 'Mountain', expectedKm: 540 },
    
    // Cross-region tests
    { from: 'Mumbai', to: 'Bangalore', terrain: 'Highway', expectedKm: 850 },
    { from: 'Delhi', to: 'Bangalore', terrain: 'Highway', expectedKm: 2200 },
    { from: 'Kolkata', to: 'Delhi', terrain: 'Highway', expectedKm: 1450 },
    
    // All major cities to all major cities - should not error
    { from: 'Delhi', to: 'Mumbai', terrain: 'Highway' },
    { from: 'Bangalore', to: 'Kochi', terrain: 'Scenic Route' },
    { from: 'Jaipur', to: 'Goa', terrain: 'Highway' },
    { from: 'Shimla', to: 'Manali', terrain: 'Mountain' },
    { from: 'Ahmedabad', to: 'Jaipur', terrain: 'Highway' },
    { from: 'Pune', to: 'Goa', terrain: 'Scenic Route' },
    { from: 'Hampi', to: 'Bangalore', terrain: 'Highway' },
    
    // Reverse routes (should work both ways)
    { from: 'Alleppey', to: 'Ahmedabad', terrain: 'Highway' },
    { from: 'Ooty', to: 'Bangalore', terrain: 'Mountain' },
    { from: 'Mysore', to: 'Bangalore', terrain: 'Highway' },
];

const TEST_CITIES = [
    'Delhi', 'Jaipur', 'Goa', 'Shimla', 'Bangalore', 'Mumbai', 'Ahmedabad',
    'Coorg', 'Ooty', 'Mysore', 'Hampi', 'Pondicherry', 'Munnar', 'Kodaikanal',
    'Gokarna', 'Chikmagalur', 'Wayanad', 'Alleppey', 'Kochi', 'Nandi Hills',
    'Dandeli', 'Gandikota', 'Thekkady', 'Kottayam', 'Salem', 'Leh', 'Manali',
    'Rishikesh', 'Udaipur', 'Jaisalmer', 'Gangtok', 'Tawang', 'Cherrapunji',
    'Mahabaleshwar', 'Pune', 'Malshej Ghat', 'Jodhpur', 'Lonavala', 'Coonoor'
];

// Test results tracker
const testResults = {
    passed: [],
    failed: [],
    warnings: [],
    totalTests: 0,
    startTime: null,
    endTime: null
};

/**
 * Validate a single route
 */
async function validateRoute(testCase) {
    const { from, to, terrain, expectedKm } = testCase;
    
    // Simulate planTrip function logic
    try {
        // Check if cities exist in POPULAR_DESTINATIONS
        const fromDest = POPULAR_DESTINATIONS.find(d => d.city.toLowerCase() === from.toLowerCase());
        const toDest = POPULAR_DESTINATIONS.find(d => d.city.toLowerCase() === to.toLowerCase());
        
        if (!fromDest) {
            return {
                status: 'FAILED',
                reason: `Source city "${from}" not found in POPULAR_DESTINATIONS`,
                from, to, terrain
            };
        }
        
        if (!toDest) {
            return {
                status: 'FAILED',
                reason: `Destination city "${to}" not found in POPULAR_DESTINATIONS`,
                from, to, terrain
            };
        }
        
        // Get intermediate stops
        const stops = getIntermediateStops(from, to);
        
        // Check if stops were found
        let stopsStatus = 'PASS';
        let stopsWarning = null;
        
        if (!stops || stops.length === 0) {
            stopsStatus = 'WARN';
            stopsWarning = `No intermediate stops generated for ${from} → ${to}`;
        }
        
        // Get suggested highway route if Highway terrain
        let routeStatus = 'PASS';
        let routeWarning = null;
        
        if (terrain === 'Highway') {
            const route = getSuggestedHighwayRoute(from, to);
            
            // Check if generic fallback is being used
            if (route && route.includes('Check Google Maps')) {
                routeStatus = 'WARN';
                routeWarning = `Using generic highway suggestion (no specific route database) for ${from} → ${to}`;
            }
        }
        
        // Overall status
        const hasWarnings = stopsStatus === 'WARN' || routeStatus === 'WARN';
        const overallStatus = hasWarnings ? 'PASSED_WITH_WARNINGS' : 'PASSED';
        
        return {
            status: overallStatus,
            from,
            to,
            terrain,
            stopsCount: stops ? stops.length : 0,
            stops: stops,
            warnings: [stopsWarning, routeWarning].filter(w => w),
            expectedKm
        };
    } catch (error) {
        return {
            status: 'ERROR',
            reason: error.message,
            from, to, terrain
        };
    }
}

/**
 * Run all test cases
 */
async function runAllTests() {
    console.clear();
    console.log('🧪 BIKER TRIP PLANNER - COMPREHENSIVE ROUTE TEST');
    console.log('================================================\n');
    
    testResults.startTime = Date.now();
    testResults.totalTests = TEST_ROUTES.length;
    
    console.log(`Testing ${TEST_ROUTES.length} route combinations...\n`);
    
    for (const testCase of TEST_ROUTES) {
        const result = await validateRoute(testCase);
        
        if (result.status === 'PASSED') {
            testResults.passed.push(result);
            console.log(`✅ PASS: ${result.from} → ${result.to} (${result.stopsCount} stops)`);
        } else if (result.status === 'PASSED_WITH_WARNINGS') {
            testResults.passed.push(result);
            testResults.warnings.push(result);
            console.log(`⚠️  WARN: ${result.from} → ${result.to}`);
            result.warnings.forEach(w => console.log(`     └─ ${w}`));
        } else {
            testResults.failed.push(result);
            console.log(`❌ FAIL: ${result.from} → ${result.to}`);
            console.log(`     └─ ${result.reason}`);
        }
    }
    
    testResults.endTime = Date.now();
    
    // Print summary
    printTestSummary();
    
    // Return results for further analysis
    return testResults;
}

/**
 * Test all city combinations (brute force test)
 */
async function testAllCityCombinations() {
    console.clear();
    console.log('🔥 BRUTE FORCE TEST - ALL CITY COMBINATIONS');
    console.log('==========================================\n');
    
    const results = {
        total: 0,
        success: 0,
        noStops: 0,
        errors: 0,
        combinations: []
    };
    
    const totalCombinations = TEST_CITIES.length * (TEST_CITIES.length - 1);
    console.log(`Testing ${totalCombinations} combinations (${TEST_CITIES.length} cities × ${TEST_CITIES.length - 1} destinations)...\n`);
    
    for (let i = 0; i < TEST_CITIES.length; i++) {
        for (let j = 0; j < TEST_CITIES.length; j++) {
            if (i === j) continue; // Skip same city
            
            const from = TEST_CITIES[i];
            const to = TEST_CITIES[j];
            
            results.total++;
            
            try {
                const stops = getIntermediateStops(from, to);
                
                if (!stops || stops.length === 0) {
                    results.noStops++;
                    results.combinations.push({
                        from, to,
                        status: 'NO_STOPS',
                        stopsCount: 0
                    });
                } else {
                    results.success++;
                    results.combinations.push({
                        from, to,
                        status: 'SUCCESS',
                        stopsCount: stops.length
                    });
                }
            } catch (error) {
                results.errors++;
                results.combinations.push({
                    from, to,
                    status: 'ERROR',
                    error: error.message
                });
            }
        }
    }
    
    // Print brute force summary
    console.log(`\n📊 BRUTE FORCE TEST RESULTS:`);
    console.log(`Total Combinations:  ${results.total}`);
    console.log(`✅ Success:          ${results.success} (${(results.success * 100 / results.total).toFixed(1)}%)`);
    console.log(`⚠️  No Stops Found:   ${results.noStops} (${(results.noStops * 100 / results.total).toFixed(1)}%)`);
    console.log(`❌ Errors:           ${results.errors} (${(results.errors * 100 / results.total).toFixed(1)}%)`);
    
    // Show problematic combinations
    if (results.noStops > 0) {
        console.log(`\n🔍 Combinations with NO STOPS (should have at least some):`);
        results.combinations
            .filter(c => c.status === 'NO_STOPS')
            .slice(0, 10)
            .forEach(c => console.log(`   ${c.from} → ${c.to}`));
        
        if (results.noStops > 10) {
            console.log(`   ... and ${results.noStops - 10} more`);
        }
    }
    
    return results;
}

/**
 * Print test summary
 */
function printTestSummary() {
    const duration = (testResults.endTime - testResults.startTime) / 1000;
    
    console.log('\n\n📊 TEST SUMMARY');
    console.log('===============');
    console.log(`Total Tests:     ${testResults.totalTests}`);
    console.log(`✅ Passed:       ${testResults.passed.length} (${(testResults.passed.length * 100 / testResults.totalTests).toFixed(1)}%)`);
    console.log(`⚠️  Warnings:     ${testResults.warnings.length}`);
    console.log(`❌ Failed:       ${testResults.failed.length}`);
    console.log(`⏱️  Duration:     ${duration.toFixed(2)}s`);
    
    if (testResults.failed.length > 0) {
        console.log('\n❌ FAILED TESTS:');
        testResults.failed.forEach(test => {
            console.log(`\n  ${test.from} → ${test.to}`);
            console.log(`  Reason: ${test.reason}`);
        });
    }
    
    if (testResults.warnings.length > 0) {
        console.log('\n⚠️  TESTS WITH WARNINGS:');
        testResults.warnings.forEach(test => {
            console.log(`\n  ${test.from} → ${test.to}`);
            test.warnings.forEach(w => console.log(`  • ${w}`));
        });
    }
}

/**
 * Run comprehensive validation
 */
async function runComprehensiveValidation() {
    console.log('🚀 Starting Comprehensive Route Validation...\n');
    
    // Test 1: Specific routes
    await runAllTests();
    
    // Test 2: All combinations
    console.log('\n\n');
    await testAllCityCombinations();
    
    console.log('\n✅ Comprehensive validation complete!');
    console.log('Run: window.testResults to see detailed results');
    console.log('Run: testAllCityCombinations() for brute force test');
}

// Store results globally
window.testResults = testResults;
window.validateRoute = validateRoute;
window.runAllTests = runAllTests;
window.runComprehensiveValidation = runComprehensiveValidation;
window.testAllCityCombinations = testAllCityCombinations;

// Auto-run on page load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        console.log('✅ Test suite loaded! Run: runComprehensiveValidation()');
    });
} else {
    console.log('✅ Test suite loaded! Run: runComprehensiveValidation()');
}
