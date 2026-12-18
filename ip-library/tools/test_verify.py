import unittest
from verify import parse


class ReportTests(unittest.TestCase):
    def test_counts(self):
        tests, totals = parse("[PASS] one\n[FAIL] two\nSUMMARY pass=1 fail=1")
        self.assertEqual(tests[1]["status"], "fail")
        self.assertEqual(totals, {"pass": 1, "fail": 1})

    def test_reject(self):
        for bad in ("", "SUMMARY pass=0 fail=0", "[PASS] one",
                    "[FAIL] bad\nSUMMARY pass=1 fail=0",
                    "[PASS] one\nSUMMARY pass=1 fail=0\nSUMMARY pass=1 fail=0",
                    "[PASS] one\nSUMMARY pass=1 fail=0\n[FAIL] late"):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                parse(bad)

    def test_missing_check_label(self):
        with self.assertRaises(ValueError):
            parse("[PASS]\nSUMMARY pass=1 fail=0")
