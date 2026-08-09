import { extractExactOrderId } from '../server/api/chat.js'

console.log('--- ICON EDITZ AI ORDER ID EXTRACTION TESTS ---')

// TEST 1: User sends exact ID
const test1Input = 'order_TNM123ABC'
const test1Extracted = extractExactOrderId(test1Input)
console.log(`TEST 1: Input "${test1Input}" => Extracted "${test1Extracted}"`)
if (test1Extracted === 'order_TNM123ABC') {
  console.log('✅ TEST 1 PASSED: Exact casing preserved!')
} else {
  console.error(`❌ TEST 1 FAILED: Expected "order_TNM123ABC", got "${test1Extracted}"`)
}

// TEST 2: User sends "Check order_TNM123ABC"
const test2Input = 'Check order_TNM123ABC'
const test2Extracted = extractExactOrderId(test2Input)
console.log(`TEST 2: Input "${test2Input}" => Extracted "${test2Extracted}"`)
if (test2Extracted === 'order_TNM123ABC') {
  console.log('✅ TEST 2 PASSED: Exact casing extracted from sentence!')
} else {
  console.error(`❌ TEST 2 FAILED: Expected "order_TNM123ABC", got "${test2Extracted}"`)
}

// TEST 3: User sends "My order is order_TNM123ABC, I need my download"
const test3Input = 'My order is order_TNM123ABC, I need my download'
const test3Extracted = extractExactOrderId(test3Input)
console.log(`TEST 3: Input "${test3Input}" => Extracted "${test3Extracted}"`)
if (test3Extracted === 'order_TNM123ABC') {
  console.log('✅ TEST 3 PASSED: Exact casing extracted from long prompt!')
} else {
  console.error(`❌ TEST 3 FAILED: Expected "order_TNM123ABC", got "${test3Extracted}"`)
}

// TEST 4: Invalid ID "hello123"
const test4Input = 'hello123'
const test4Extracted = extractExactOrderId(test4Input)
console.log(`TEST 4: Input "${test4Input}" => Extracted "${test4Extracted}"`)
if (test4Extracted === null) {
  console.log('✅ TEST 4 PASSED: Non-order prompt correctly yields null!')
} else {
  console.error(`❌ TEST 4 FAILED: Expected null, got "${test4Extracted}"`)
}

console.log('--- ALL UNIT TESTS COMPLETE ---')
