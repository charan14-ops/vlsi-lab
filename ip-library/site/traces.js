export const picks={
 soc:'clk psel penable pwrite paddr pwdata pready pslverr prdata tx gpio_o',
 crc:'clk clear valid data crc16 crc32',
 debounce:'clk raw synced clean rise',
 alu_rf:'clk op a b result carry overflow negative zero',
 pwm_timer:'clk enable period duty count pwm tick',
 uart:'clk tx_valid tx_data tx rx rx_valid rx_data',
 spi:'sclk cs_n mosi miso tx_data rx_data done',
 i2c:'scl_i sda_i scl_low sda_low slot busy done',
 async_fifo:'wclk rclk push pop din dout wg rg full empty'
}
export const selected=new Map()
export function upper(changes,t){
 let a=0,b=changes.length
 while(a<b){const m=(a+b)>>1;if(changes[m][0]<=t)a=m+1;else b=m}
 return a
}
export function valueAt(s,t){
 return s.changes[upper(s.changes,t)-1]?.[1]??'x'.repeat(s.width)
}
export function format(bits,base){
 if(/[xz]/i.test(bits)||base===2||bits.length===1)return bits
 const n=BigInt('0b'+bits)
 return base===16?'0x'+n.toString(16).toUpperCase().padStart(Math.ceil(bits.length/4),'0'):n.toString()
}
export function prepare(data,id){
 const [,n,u]=data.timescale.match(/^(1|10|100)([fpnum]?s)$/)
 const scale=Number(n)*({fs:1e-6,ps:.001,ns:1,us:1000,ms:1e6,s:1e9})[u]
 const map=new Map(data.signals.map(s=>[s.name.split('.').pop(),s]))
 const rows=picks[id].split(' ').map(name=>({...map.get(name),name})).filter(s=>s.changes)
 const end=Math.max(...rows.map(s=>s.changes.at(-1)[0]))
 const edges=rows[0].changes.filter(([,v])=>v==='0'||v==='1')
 return {rows,end,edges,cycles:edges.filter(([,v])=>v==='1'),scale}
}
