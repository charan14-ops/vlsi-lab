export const t = {
 brand:'VLSI Lab', nav:'Blocks', pack:'Get the pack', theme:'Switch color theme', title:'Explore digital design', accent:'one signal at a time.',
 pitch:'Try a block, trace its signals and check the results against real Verilog simulations.',
 browse:'Browse blocks', sample:'Explore PWM', library:'IP library', count:'09 blocks', search:'Find a block', clear:'Clear search',
 status:'RTL capture', scope:'PWM / Timer', time:'10 ns/div', traces:['Clock','PWM','Tick'], waveAlt:'Two PWM periods at half duty, with a tick after every four clock cycles.',
 tabs:['Try it','Learn','Signals','Proof'], next:'Next',prev:'Previous',close:'Close',tablist:'Block sections',
 footer:'VLSI Lab',source:'View source',demo:'Behavioural model in your browser. Proof shows the real RTL simulation.',
 progress:'In development',verified:'RTL verified', preview:'Design preview',loading:'Loading block…',err:'This section could not load.',retry:'Retry',
 noProof:'No verified results yet. Open PWM to inspect a completed run.',noResults:'No matching blocks. Try a signal such as clk or tx.',
 planned:'This block is on the build list. Explore PWM for a working example.',unknown:'Block unavailable',
 plannedTry:'Interactive controls are in development. Open Learn for the design outline.',
 packTitle:'Lab pack',packInfo:'The pack is in development. Start with the free PWM lab and its verified RTL.',
 sampleLink:'Open the free lab', included:'Planned contents',contents:'Ten experiments, interview practice, viva answers and a two-day workshop.',
 period:'Period',duty:'High cycles',cycles:'cycles',pins:'Ports',param:'Parameters',mistakes:'Common mistakes',
 setup:'Setup slack',hold:'Hold slack',cells:'Yosys cells',checks:'Checks passed',layout:'SKY130A layout',rtl:'RTL run',physical:'Layout run',
 model:'Duty cycle', reset:'Reset', more:'View the block files', all:'All blocks', help:'Open a block to explore its design.',
 corners:'DRC errors', lvs:'LVS', yes:'Pass',no:'Fail', raw:'View waveform data',port:'Port',role:'Description',summary:'Simulation results',table:'Show trace as a table'
}
export const catalog = [
 ['uart','UART','Serial transmit and receive','16-byte FIFOs','Parity options','Baud control','tx rx baud parity'],
 ['spi','SPI','Clocked serial transfers','4 clock modes','Master + slave','8-bit transfers','sclk mosi miso cs_n cpha cpol'],
 ['i2c','I²C','Two-wire device control','7-bit addresses','Clock stretching','ACK detection','scl sda i2c ack nack'],
 ['async_fifo','Async FIFO','Data across clock domains','Gray-code pointers','Dual clocks','Full and empty flags','cdc metastability push pop empty full wclk rclk'],
 ['pwm_timer','PWM / Timer','Pulse width and periodic ticks','16-bit counter','85 RTL checks','SKY130A layout','pwm duty period tick clk rst_n enable timing setup hold'],
 ['crc','CRC','Detect corrupted data','16 or 32 bits','XOR feedback','Byte streaming','checksum polynomial'],
 ['debounce','Debouncer','Clean up button presses','2-flop synchronizer','Stable count','Edge detection','cdc metastability button raw clean rise'],
 ['alu_rf','ALU + Registers','Arithmetic and logic operations','32-bit operands','16 registers','Status flags','register file opcode overflow carry'],
 ['soc','Tiny SoC','Peripherals on a shared bus','APB-style bus','UART + GPIO','Timer interrupt','psel penable pwrite paddr']
].map(([id,title,summary,fact,second,third,terms],i)=>({id,title,summary,fact,second,third,terms,index:i}))
