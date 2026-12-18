import unittest
from vcd2json import convert

HEADER = """$timescale
 1 ns $end
$scope module tb $end
$var wire 1 ! clk $end
$var reg 8 % data [7:0] $end
$scope module dut $end
$var wire 1 ! clock $end
$upscope $end
$upscope $end
$enddefinitions $end
"""


class WaveTests(unittest.TestCase):
    def test_window(self):
        result = convert((HEADER + "#500 $dumpvars 0! b1 % $end #505 1! #525 b10101010 %").splitlines())
        self.assertEqual(result["timescale"], "1ns")
        clk, data, alias = result["signals"]
        self.assertEqual(clk["changes"], [[0, "0"], [5, "1"]])
        self.assertEqual(alias["name"], "tb.dut.clock")
        self.assertEqual(alias["changes"], clk["changes"])
        self.assertEqual(data["changes"], [[0, "00000001"], [25, "10101010"]])

    def test_unknowns(self):
        signals = convert([HEADER, "0! #1 bZ % #2 bX1 %"])["signals"]
        self.assertEqual(signals[1]["changes"], [[0, "xxxxxxxx"], [1, "zzzzzzzz"], [2, "xxxxxxx1"]])

    def test_delta_cycles(self):
        self.assertEqual(convert([HEADER, "0! #2 1! 0! #3 1!"])["signals"][0]["changes"],
                         [[0, "0"], [3, "1"]])

    def test_invalid(self):
        for body in ("", "1?", "#2 0! #1 1!", "b111111111 %", "b20 %"):
            with self.subTest(body=body), self.assertRaises(ValueError):
                convert([HEADER, body])


if __name__ == "__main__":
    unittest.main()
