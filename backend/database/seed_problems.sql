-- Problèmes d'exemple de style LeetCode
-- À exécuter après problems_schema.sql

-- 1. Two Sum (Easy)
INSERT INTO problems (slug, title, description, difficulty, category, examples, constraints, test_cases, starter_code, tags, companies)
VALUES (
  'two-sum',
  'Two Sum',
  'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.

You may assume that each input would have exactly one solution, and you may not use the same element twice.

You can return the answer in any order.',
  'Easy',
  'Array',
  '[
    {
      "input": "nums = [2,7,11,15], target = 9",
      "output": "[0,1]",
      "explanation": "Because nums[0] + nums[1] == 9, we return [0, 1]."
    },
    {
      "input": "nums = [3,2,4], target = 6",
      "output": "[1,2]"
    },
    {
      "input": "nums = [3,3], target = 6",
      "output": "[0,1]"
    }
  ]'::jsonb,
  '• 2 <= nums.length <= 10^4
• -10^9 <= nums[i] <= 10^9
• -10^9 <= target <= 10^9
• Only one valid answer exists.',
  '[
    {"input": {"nums": [2,7,11,15], "target": 9}, "expected_output": [0,1]},
    {"input": {"nums": [3,2,4], "target": 6}, "expected_output": [1,2]},
    {"input": {"nums": [3,3], "target": 6}, "expected_output": [0,1]},
    {"input": {"nums": [1,5,3,7,9], "target": 10}, "expected_output": [1,3]},
    {"input": {"nums": [-1,-2,-3,-4,-5], "target": -8}, "expected_output": [2,4]}
  ]'::jsonb,
  '{
    "javascript": "function twoSum(nums, target) {\n  // Your code here\n}",
    "python": "def twoSum(nums, target):\n    # Your code here\n    pass",
    "java": "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Your code here\n    }\n}"
  }'::jsonb,
  ARRAY['Array', 'Hash Table'],
  ARRAY['Google', 'Amazon', 'Facebook', 'Microsoft']
);

-- 2. Reverse String (Easy)
INSERT INTO problems (slug, title, description, difficulty, category, examples, constraints, test_cases, starter_code, tags)
VALUES (
  'reverse-string',
  'Reverse String',
  'Write a function that reverses a string. The input string is given as an array of characters `s`.

You must do this by modifying the input array in-place with O(1) extra memory.',
  'Easy',
  'String',
  '[
    {
      "input": "s = [\"h\",\"e\",\"l\",\"l\",\"o\"]",
      "output": "[\"o\",\"l\",\"l\",\"e\",\"h\"]"
    },
    {
      "input": "s = [\"H\",\"a\",\"n\",\"n\",\"a\",\"h\"]",
      "output": "[\"h\",\"a\",\"n\",\"n\",\"a\",\"H\"]"
    }
  ]'::jsonb,
  '• 1 <= s.length <= 10^5
• s[i] is a printable ascii character.',
  '[
    {"input": {"s": ["h","e","l","l","o"]}, "expected_output": ["o","l","l","e","h"]},
    {"input": {"s": ["H","a","n","n","a","h"]}, "expected_output": ["h","a","n","n","a","H"]},
    {"input": {"s": ["A"]}, "expected_output": ["A"]},
    {"input": {"s": ["a","b"]}, "expected_output": ["b","a"]}
  ]'::jsonb,
  '{
    "javascript": "function reverseString(s) {\n  // Your code here\n}",
    "python": "def reverseString(s):\n    # Your code here\n    pass",
    "java": "class Solution {\n    public void reverseString(char[] s) {\n        // Your code here\n    }\n}"
  }'::jsonb,
  ARRAY['Two Pointers', 'String']
);

-- 3. Palindrome Number (Easy)
INSERT INTO problems (slug, title, description, difficulty, category, examples, constraints, test_cases, starter_code, tags)
VALUES (
  'palindrome-number',
  'Palindrome Number',
  'Given an integer `x`, return `true` if `x` is a palindrome, and `false` otherwise.

An integer is a palindrome when it reads the same forward and backward.',
  'Easy',
  'Math',
  '[
    {
      "input": "x = 121",
      "output": "true",
      "explanation": "121 reads as 121 from left to right and from right to left."
    },
    {
      "input": "x = -121",
      "output": "false",
      "explanation": "From left to right, it reads -121. From right to left, it becomes 121-. Therefore it is not a palindrome."
    },
    {
      "input": "x = 10",
      "output": "false",
      "explanation": "Reads 01 from right to left. Therefore it is not a palindrome."
    }
  ]'::jsonb,
  '• -2^31 <= x <= 2^31 - 1',
  '[
    {"input": {"x": 121}, "expected_output": true},
    {"input": {"x": -121}, "expected_output": false},
    {"input": {"x": 10}, "expected_output": false},
    {"input": {"x": 0}, "expected_output": true},
    {"input": {"x": 12321}, "expected_output": true}
  ]'::jsonb,
  '{
    "javascript": "function isPalindrome(x) {\n  // Your code here\n}",
    "python": "def isPalindrome(x):\n    # Your code here\n    pass",
    "java": "class Solution {\n    public boolean isPalindrome(int x) {\n        // Your code here\n    }\n}"
  }'::jsonb,
  ARRAY['Math']
);

-- 4. FizzBuzz (Easy)
INSERT INTO problems (slug, title, description, difficulty, category, examples, constraints, test_cases, starter_code, tags)
VALUES (
  'fizz-buzz',
  'FizzBuzz',
  'Given an integer `n`, return a string array `answer` (1-indexed) where:

• `answer[i] == "FizzBuzz"` if `i` is divisible by 3 and 5.
• `answer[i] == "Fizz"` if `i` is divisible by 3.
• `answer[i] == "Buzz"` if `i` is divisible by 5.
• `answer[i] == i` (as a string) if none of the above conditions are true.',
  'Easy',
  'Math',
  '[
    {
      "input": "n = 3",
      "output": "[\"1\",\"2\",\"Fizz\"]"
    },
    {
      "input": "n = 5",
      "output": "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]"
    },
    {
      "input": "n = 15",
      "output": "[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\"]"
    }
  ]'::jsonb,
  '• 1 <= n <= 10^4',
  '[
    {"input": {"n": 3}, "expected_output": ["1","2","Fizz"]},
    {"input": {"n": 5}, "expected_output": ["1","2","Fizz","4","Buzz"]},
    {"input": {"n": 15}, "expected_output": ["1","2","Fizz","4","Buzz","Fizz","7","8","Fizz","Buzz","11","Fizz","13","14","FizzBuzz"]},
    {"input": {"n": 1}, "expected_output": ["1"]}
  ]'::jsonb,
  '{
    "javascript": "function fizzBuzz(n) {\n  // Your code here\n}",
    "python": "def fizzBuzz(n):\n    # Your code here\n    pass",
    "java": "class Solution {\n    public List<String> fizzBuzz(int n) {\n        // Your code here\n    }\n}"
  }'::jsonb,
  ARRAY['Math', 'String']
);

-- 5. Valid Parentheses (Easy)
INSERT INTO problems (slug, title, description, difficulty, category, examples, constraints, test_cases, starter_code, tags, companies)
VALUES (
  'valid-parentheses',
  'Valid Parentheses',
  'Given a string `s` containing just the characters `''(''`, `'')''`, `''{''`, `''}''`, `''[''` and `'']''`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.',
  'Easy',
  'Stack',
  '[
    {
      "input": "s = \"()\"",
      "output": "true"
    },
    {
      "input": "s = \"()[]{}\"",
      "output": "true"
    },
    {
      "input": "s = \"(]\"",
      "output": "false"
    }
  ]'::jsonb,
  '• 1 <= s.length <= 10^4
• s consists of parentheses only ''()[]{}''.',
  '[
    {"input": {"s": "()"}, "expected_output": true},
    {"input": {"s": "()[]{}"}, "expected_output": true},
    {"input": {"s": "(]"}, "expected_output": false},
    {"input": {"s": "([)]"}, "expected_output": false},
    {"input": {"s": "{[]}"}, "expected_output": true}
  ]'::jsonb,
  '{
    "javascript": "function isValid(s) {\n  // Your code here\n}",
    "python": "def isValid(s):\n    # Your code here\n    pass",
    "java": "class Solution {\n    public boolean isValid(String s) {\n        // Your code here\n    }\n}"
  }'::jsonb,
  ARRAY['String', 'Stack'],
  ARRAY['Google', 'Amazon', 'Bloomberg']
);

-- 6. Maximum Subarray (Medium)
INSERT INTO problems (slug, title, description, difficulty, category, examples, constraints, test_cases, starter_code, tags, companies)
VALUES (
  'maximum-subarray',
  'Maximum Subarray',
  'Given an integer array `nums`, find the subarray with the largest sum, and return its sum.',
  'Medium',
  'Dynamic Programming',
  '[
    {
      "input": "nums = [-2,1,-3,4,-1,2,1,-5,4]",
      "output": "6",
      "explanation": "The subarray [4,-1,2,1] has the largest sum 6."
    },
    {
      "input": "nums = [1]",
      "output": "1"
    },
    {
      "input": "nums = [5,4,-1,7,8]",
      "output": "23"
    }
  ]'::jsonb,
  '• 1 <= nums.length <= 10^5
• -10^4 <= nums[i] <= 10^4',
  '[
    {"input": {"nums": [-2,1,-3,4,-1,2,1,-5,4]}, "expected_output": 6},
    {"input": {"nums": [1]}, "expected_output": 1},
    {"input": {"nums": [5,4,-1,7,8]}, "expected_output": 23},
    {"input": {"nums": [-1]}, "expected_output": -1},
    {"input": {"nums": [-2,-1]}, "expected_output": -1}
  ]'::jsonb,
  '{
    "javascript": "function maxSubArray(nums) {\n  // Your code here\n}",
    "python": "def maxSubArray(nums):\n    # Your code here\n    pass",
    "java": "class Solution {\n    public int maxSubArray(int[] nums) {\n        // Your code here\n    }\n}"
  }'::jsonb,
  ARRAY['Array', 'Dynamic Programming', 'Divide and Conquer'],
  ARRAY['Amazon', 'Microsoft', 'LinkedIn']
);

-- 7. Merge Two Sorted Lists (Easy)
INSERT INTO problems (slug, title, description, difficulty, category, examples, constraints, test_cases, starter_code, tags)
VALUES (
  'merge-two-sorted-lists',
  'Merge Two Sorted Lists',
  'You are given the heads of two sorted linked lists `list1` and `list2`.

Merge the two lists into one sorted list. The list should be made by splicing together the nodes of the first two lists.

Return the head of the merged linked list.',
  'Easy',
  'Linked List',
  '[
    {
      "input": "list1 = [1,2,4], list2 = [1,3,4]",
      "output": "[1,1,2,3,4,4]"
    },
    {
      "input": "list1 = [], list2 = []",
      "output": "[]"
    },
    {
      "input": "list1 = [], list2 = [0]",
      "output": "[0]"
    }
  ]'::jsonb,
  '• The number of nodes in both lists is in the range [0, 50].
• -100 <= Node.val <= 100
• Both list1 and list2 are sorted in non-decreasing order.',
  '[
    {"input": {"list1": [1,2,4], "list2": [1,3,4]}, "expected_output": [1,1,2,3,4,4]},
    {"input": {"list1": [], "list2": []}, "expected_output": []},
    {"input": {"list1": [], "list2": [0]}, "expected_output": [0]},
    {"input": {"list1": [1,2,3], "list2": [4,5,6]}, "expected_output": [1,2,3,4,5,6]}
  ]'::jsonb,
  '{
    "javascript": "function mergeTwoLists(list1, list2) {\n  // Your code here\n}",
    "python": "def mergeTwoLists(list1, list2):\n    # Your code here\n    pass",
    "java": "class Solution {\n    public ListNode mergeTwoLists(ListNode list1, ListNode list2) {\n        // Your code here\n    }\n}"
  }'::jsonb,
  ARRAY['Linked List', 'Recursion']
);

-- 8. Best Time to Buy and Sell Stock (Easy)
INSERT INTO problems (slug, title, description, difficulty, category, examples, constraints, test_cases, starter_code, tags, companies)
VALUES (
  'best-time-to-buy-and-sell-stock',
  'Best Time to Buy and Sell Stock',
  'You are given an array `prices` where `prices[i]` is the price of a given stock on the `ith` day.

You want to maximize your profit by choosing a single day to buy one stock and choosing a different day in the future to sell that stock.

Return the maximum profit you can achieve from this transaction. If you cannot achieve any profit, return `0`.',
  'Easy',
  'Array',
  '[
    {
      "input": "prices = [7,1,5,3,6,4]",
      "output": "5",
      "explanation": "Buy on day 2 (price = 1) and sell on day 5 (price = 6), profit = 6-1 = 5."
    },
    {
      "input": "prices = [7,6,4,3,1]",
      "output": "0",
      "explanation": "In this case, no transactions are done and the max profit = 0."
    }
  ]'::jsonb,
  '• 1 <= prices.length <= 10^5
• 0 <= prices[i] <= 10^4',
  '[
    {"input": {"prices": [7,1,5,3,6,4]}, "expected_output": 5},
    {"input": {"prices": [7,6,4,3,1]}, "expected_output": 0},
    {"input": {"prices": [1,2]}, "expected_output": 1},
    {"input": {"prices": [2,4,1]}, "expected_output": 2}
  ]'::jsonb,
  '{
    "javascript": "function maxProfit(prices) {\n  // Your code here\n}",
    "python": "def maxProfit(prices):\n    # Your code here\n    pass",
    "java": "class Solution {\n    public int maxProfit(int[] prices) {\n        // Your code here\n    }\n}"
  }'::jsonb,
  ARRAY['Array', 'Dynamic Programming'],
  ARRAY['Amazon', 'Microsoft', 'Facebook']
);

-- 9. Contains Duplicate (Easy)
INSERT INTO problems (slug, title, description, difficulty, category, examples, constraints, test_cases, starter_code, tags)
VALUES (
  'contains-duplicate',
  'Contains Duplicate',
  'Given an integer array `nums`, return `true` if any value appears at least twice in the array, and return `false` if every element is distinct.',
  'Easy',
  'Array',
  '[
    {
      "input": "nums = [1,2,3,1]",
      "output": "true"
    },
    {
      "input": "nums = [1,2,3,4]",
      "output": "false"
    },
    {
      "input": "nums = [1,1,1,3,3,4,3,2,4,2]",
      "output": "true"
    }
  ]'::jsonb,
  '• 1 <= nums.length <= 10^5
• -10^9 <= nums[i] <= 10^9',
  '[
    {"input": {"nums": [1,2,3,1]}, "expected_output": true},
    {"input": {"nums": [1,2,3,4]}, "expected_output": false},
    {"input": {"nums": [1,1,1,3,3,4,3,2,4,2]}, "expected_output": true}
  ]'::jsonb,
  '{
    "javascript": "function containsDuplicate(nums) {\n  // Your code here\n}",
    "python": "def containsDuplicate(nums):\n    # Your code here\n    pass",
    "java": "class Solution {\n    public boolean containsDuplicate(int[] nums) {\n        // Your code here\n    }\n}"
  }'::jsonb,
  ARRAY['Array', 'Hash Table', 'Sorting']
);

-- 10. Single Number (Easy)
INSERT INTO problems (slug, title, description, difficulty, category, examples, constraints, test_cases, starter_code, tags)
VALUES (
  'single-number',
  'Single Number',
  'Given a non-empty array of integers `nums`, every element appears twice except for one. Find that single one.

You must implement a solution with a linear runtime complexity and use only constant extra space.',
  'Easy',
  'Array',
  '[
    {
      "input": "nums = [2,2,1]",
      "output": "1"
    },
    {
      "input": "nums = [4,1,2,1,2]",
      "output": "4"
    },
    {
      "input": "nums = [1]",
      "output": "1"
    }
  ]'::jsonb,
  '• 1 <= nums.length <= 3 * 10^4
• -3 * 10^4 <= nums[i] <= 3 * 10^4
• Each element in the array appears twice except for one element which appears only once.',
  '[
    {"input": {"nums": [2,2,1]}, "expected_output": 1},
    {"input": {"nums": [4,1,2,1,2]}, "expected_output": 4},
    {"input": {"nums": [1]}, "expected_output": 1}
  ]'::jsonb,
  '{
    "javascript": "function singleNumber(nums) {\n  // Your code here\n}",
    "python": "def singleNumber(nums):\n    # Your code here\n    pass",
    "java": "class Solution {\n    public int singleNumber(int[] nums) {\n        // Your code here\n    }\n}"
  }'::jsonb,
  ARRAY['Array', 'Bit Manipulation']
);

-- Mettre à jour les acceptance rates initiales de manière réaliste
UPDATE problems SET acceptance_rate = 
  CASE difficulty
    WHEN 'Easy' THEN 45.0 + (RANDOM() * 20)
    WHEN 'Medium' THEN 35.0 + (RANDOM() * 15)
    WHEN 'Hard' THEN 25.0 + (RANDOM() * 10)
  END;
