import copy
import unittest

from audit import audit_block
from vcd2json import convert


class AuditTests(unittest.TestCase):
    def setUp(self):
        log = "[PASS] edge\nSUMMARY pass=1 fail=0"
        vcd = "$timescale 1ns $end\n$var wire 1 ! clk $end\n$enddefinitions $end\n#0 0!\n#1 1!"
        report = dict(id="demo", fixture=False, revision="a"*40, tests=[
            dict(name="edge", status="pass")], lint="pass", verilator="pass",
            summary={"pass": 1, "fail": 0}, yosys=dict(status="pass", cells=1, byType={"FF": 1}))
        self.args = dict(name="demo", report=report, published=copy.deepcopy(report),
                         logs=dict(sim=log, cross=log),
                         stat={"modules": {"\\demo": dict(num_cells=1, num_cells_by_type={"FF": 1})}},
                         vcd=vcd, wave=convert(vcd.splitlines()))

    def test_consistent(self):
        self.assertEqual(audit_block(**self.args), 1)

    def test_substituted_check(self):
        self.args["logs"]["cross"] = "[PASS] reset\nSUMMARY pass=1 fail=0"
        with self.assertRaisesRegex(ValueError, "disagrees"):
            audit_block(**self.args)

    def test_fixture(self):
        self.args["published"]["fixture"] = True
        with self.assertRaisesRegex(ValueError, "fixture"):
            audit_block(**self.args)

    def test_changed_trace(self):
        self.args["vcd"] = self.args["vcd"].replace("#1 1!", "#2 1!")
        with self.assertRaisesRegex(ValueError, "VCD"):
            audit_block(**self.args)

    def test_changed_cells(self):
        self.args["published"]["yosys"]["byType"] = {"OR": 1}
        with self.assertRaisesRegex(ValueError, "breakdown"):
            audit_block(**self.args)
