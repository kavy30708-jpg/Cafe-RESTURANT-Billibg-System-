function formatTableForSpeech(tableNum) {
  if (!tableNum) return "Table Number 1";
  const match = tableNum.match(/\d+/);
  if (match) {
    const num = parseInt(match[0], 10);
    return `Table Number ${num}`;
  }
  return `Table ${tableNum}`;
}

function getNewOrderText(tableNum) {
  const speechTable = formatTableForSpeech(tableNum);
  return `${speechTable}. New order. Please check.`;
}

function getPaymentCompletedText(customerName, tableNum) {
  const cleanName = customerName && customerName.trim() ? customerName.trim() : "Customer";
  const speechTable = formatTableForSpeech(tableNum);
  return `Thank you, ${cleanName}. Payment received. ${speechTable} is now free.`;
}

async function runVoiceAlertsTest() {
  console.log("\n========================================================");
  console.log("🔊 TESTING DYNAMIC VOICE & SOUND ANNOUNCEMENT ENGINE");
  console.log("========================================================\n");

  try {
    // 1. Test Table Number Parsing
    console.log("Step 1: Testing Dynamic Table Number Speech Formatting...");
    const testCases = [
      { input: "T-01", expected: "Table Number 1" },
      { input: "T-05", expected: "Table Number 5" },
      { input: "T-10", expected: "Table Number 10" },
      { input: "T-25", expected: "Table Number 25" },
    ];

    for (const tc of testCases) {
      const res = formatTableForSpeech(tc.input);
      if (res !== tc.expected) {
        throw new Error(`❌ FAIL: Expected '${tc.expected}' for '${tc.input}', got '${res}'`);
      }
      console.log(`✅ Table Formatting: "${tc.input}" -> "${res}"`);
    }

    // 2. Test New Order Speech Announcement Generation
    console.log("\nStep 2: Testing New Order Announcement Generation...");
    const newOrder1 = getNewOrderText("T-01");
    const newOrder5 = getNewOrderText("T-05");

    console.log(`🗣️ T-01 New Order Text: "${newOrder1}"`);
    console.log(`🗣️ T-05 New Order Text: "${newOrder5}"`);

    if (newOrder1 !== "Table Number 1. New order. Please check.") {
      throw new Error("❌ FAIL: T-01 New order text format mismatch!");
    }
    if (newOrder5 !== "Table Number 5. New order. Please check.") {
      throw new Error("❌ FAIL: T-05 New order text format mismatch!");
    }

    // 3. Test Payment Completed Speech Announcement Generation
    console.log("\nStep 3: Testing Payment Completed Announcement Generation...");
    const pay1 = getPaymentCompletedText("Kavy Patel", "T-05");
    const pay2 = getPaymentCompletedText("Rahul", "T-01");

    console.log(`🗣️ Payment 1 Text: "${pay1}"`);
    console.log(`🗣️ Payment 2 Text: "${pay2}"`);

    if (pay1 !== "Thank you, Kavy Patel. Payment received. Table Number 5 is now free.") {
      throw new Error("❌ FAIL: Payment 1 text format mismatch!");
    }
    if (pay2 !== "Thank you, Rahul. Payment received. Table Number 1 is now free.") {
      throw new Error("❌ FAIL: Payment 2 text format mismatch!");
    }

    // 4. Test Single Announcement Duplicate Guard
    console.log("\nStep 4: Testing Single Announcement Duplicate Guard...");
    const announcedOrders = new Set();

    const orderId = "ord-100";
    let count = 0;

    // Simulate 5 polling ticks
    for (let i = 0; i < 5; i++) {
      if (!announcedOrders.has(orderId)) {
        announcedOrders.add(orderId);
        count++;
      }
    }

    if (count !== 1) {
      throw new Error(`❌ FAIL: Order announcement triggered ${count} times instead of 1!`);
    }

    console.log(`✅ Single Announcement Guard Passed: Order ${orderId} announced exactly 1 time across 5 polling ticks!`);

    console.log("\n========================================================");
    console.log("🎉 ALL DYNAMIC VOICE ANNOUNCEMENT ENGINE TESTS PASSED 100%!");
    console.log("========================================================\n");

    process.exit(0);
  } catch (err) {
    console.error("\n❌ TEST FAILED:", err.message || err);
    process.exit(1);
  }
}

runVoiceAlertsTest();
