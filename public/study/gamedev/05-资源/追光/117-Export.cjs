// node 117-Export.cjs > NeuralPaint.hlsl (use UTF-8). Optional first argument is iteration count.
// Writes the two-layer decoder for the periodic input layout.
const n=require('./117-Beacon.cjs')().neural(true)
n.step(Number(process.argv[2]||1000))
const w=Array.from(n.weights,v=>v.toFixed(9)),vec=(k,d=1,N=4)=>'float'+N+'('+Array.from({length:N},(_,j)=>w[k+d*j]).join(', ')+')'
const out=['float3 DecodePaint(float2 uv, float viewParam)','{',
'    const float tau = 6.28318530718;',
'    float a = tau*uv.x;',
'    float4 x = float4(uv*2-1,viewParam,sin(3*a));',
'    float4 y = float4(cos(3*a),sin(a),cos(a),sin(tau*uv.y));',
'    float3 z = '+vec(144+16,17,3)+';']
for(let j=0;j<16;j++){
 let k=j*9
 out.push('    z += '+vec(144+j,17,3)+' * tanh(dot(x,'+vec(k)+') + dot(y,'+vec(k+4)+') + '+w[k+8]+');')
}
out.push('    return 1/(1+exp(-z));','}')
process.stdout.write(out.join('\n')+'\n')
