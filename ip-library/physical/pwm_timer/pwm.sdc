# 50 MHz standalone block with synchronous inputs and synchronous reset release.
set clk_pin [get_ports clk]
create_clock -name clk -period $::env(CLOCK_PERIOD) $clk_pin
set clock [get_clocks clk]
set ports [lsearch -all -inline -not -exact [all_inputs] $clk_pin]
set budget [expr {$::env(CLOCK_PERIOD) * $::env(IO_DELAY_CONSTRAINT) / 100.0}]
set_input_delay -clock $clock $budget $ports
set_output_delay -clock $clock $budget [all_outputs]
set_max_fanout $::env(MAX_FANOUT_CONSTRAINT) [current_design]
set_clock_uncertainty $::env(CLOCK_UNCERTAINTY_CONSTRAINT) $clock
set_clock_transition $::env(CLOCK_TRANSITION_CONSTRAINT) $clock
set_load [expr {$::env(OUTPUT_CAP_LOAD) / 1000.0}] [all_outputs]
lassign [split $::env(SYNTH_DRIVING_CELL) /] cell pin
set_driving_cell -lib_cell $cell -pin $pin $ports
if {[info exists ::env(SYNTH_CLK_DRIVING_CELL)]} {
    lassign [split $::env(SYNTH_CLK_DRIVING_CELL) /] cell pin
}
set_driving_cell -lib_cell $cell -pin $pin $clk_pin
if {![info exists ::env(OPENLANE_SDC_IDEAL_CLOCKS)] || !$::env(OPENLANE_SDC_IDEAL_CLOCKS)} {
    set_propagated_clock $clock
}
