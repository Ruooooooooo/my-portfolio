"""One full-screen test. A timing sample will execute a recorded command list."""
from Bench import *
from Sparks import sky

NAMES=('direct','separate','linear','half','groups')
PASSES={
    'direct':['Direct'],
    'separate':['Row','Column'],
    'linear':['PairX','PairY'],
    'half':['Reduce','HalfX','HalfY','Expand'],
    'groups':['Groups']
}

class Stage(GPU):
    def __init__(self,adapter,shape,source=None,compile_all=True,skip_mask_binding=False):
        super().__init__(adapter)
        self.w,self.h=shape
        self.W,self.H=(self.w+1)//2,(self.h+1)//2
        self.jobs={}
        self.source=Surface(self,self.w,self.h,payload=source)
        self.tmp=Surface(self,self.w,self.h)
        self.a=Surface(self,self.W,self.H)
        self.b=Surface(self,self.W,self.H)
        self.out=Surface(self,self.w,self.h,compute=True)
        self.display=Surface(self,self.w,self.h,fmt=28)
        self.dims={(w,h):self.settings([w,h,1/w,1/h]) for w,h in [(self.w,self.h),(self.W,self.H)]}
        sk=(ROOT/'Sky.hlsl').read_text(encoding='utf8')
        blur=(ROOT/'Blur.hlsl').read_text(encoding='utf8')
        self.shader(sk,'Vert','vs')
        if source is None:
            self.shader(sk,'Streak','vs')
            self.shader(sk,'Spark','ps')
        for k in ('View','Isolate'):self.shader(sk,k,'ps')
        if compile_all:
            for passes in PASSES.values():
                for name in passes:self.shader(('#define FIRE_COMPUTE 1\n' if name=='Groups' else '')+blur,name,'cs' if name=='Groups' else 'ps')
        if source is None:self.fireworks(skip_mask_binding)
        self.defer=self.make(27,0)

    def constants(self,dim):
        return self.dims[(dim.w,dim.h)]

    def set_view(self,dst):
        self.do(24,[U],4)
        self.do(44,[U,P],1,ref((F*6)(0,0,dst.w,dst.h,0,1)))
        self.do(33,[U,P,P],1,ref(dst.rtv),None)

    def fireworks(self,skip_mask_binding=False):
        count,geometry=sky()
        self.sparks=count
        points=Surface(self,512,len(geometry)//8192,2,False,False,geometry)
        self.set_view(self.source)
        self.do(50,[P,P],self.source.rtv,ref((F*4)(0,0,0,0)))
        self.do(35,[P,P,U],self.add,None,0xffffffff)
        self.do(11,[P,P,U],self.shaders['Streak'],None,0)
        self.do(9,[P,P,U],self.shaders['Spark'],None,0)
        self.do(7,[U,U,P],0,1,ref(self.constants(self.source)))
        # Both Streak (VS) and Spark (PS) read b0. They do not share a binding table.
        if not skip_mask_binding:self.do(16,[U,U,P],0,1,ref(self.constants(self.source)))
        self.do(25,[U,U,P],0,1,ref(points.srv))
        self.do(21,[U,U,U,U],6,count,0,0)
        self.do(35,[P,P,U],None,None,0xffffffff)
        self.do(25,[U,U,P],0,1,ref(P()))
        self.do(33,[U,P,P],0,None,None)

    def pixel(self,shader,source,dest,second=None):
        self.set_view(dest)
        self.do(11,[P,P,U],self.shaders['Vert'],None,0)
        self.do(9,[P,P,U],self.shaders[shader],None,0)
        self.do(16,[U,U,P],0,1,ref(self.constants(source)))
        self.do(10,[U,U,P],0,1,ref(self.linear))
        self.do(8,[U,U,P],0,1,ref(source.srv))
        if second:self.do(8,[U,U,P],1,1,ref(second.srv))
        self.do(13,[U,U],3,0)
        self.do(33,[U,P,P],0,None,None)
        self.do(8,[U,U,P],0,2,ref((P*2)()))

    def compute(self):
        self.do(69,[P,P,U],self.shaders['Groups'],None,0)
        self.do(71,[U,U,P],0,1,ref(self.constants(self.source)))
        self.do(67,[U,U,P],0,1,ref(self.source.srv))
        self.do(68,[U,U,P,P],0,1,ref(self.out.uav),None)
        self.do(41,[U,U,U],(self.w+15)//16,(self.h+15)//16,1)
        self.do(68,[U,U,P,P],0,1,ref(P()),None)
        self.do(67,[U,U,P],0,1,ref(P()))

    def blur(self,mode):
        if mode=='groups':self.compute();return
        surfaces={'direct':[self.source,self.out],
                  'separate':[self.source,self.tmp,self.out],
                  'linear':[self.source,self.tmp,self.out],
                  'half':[self.source,self.a,self.b,self.a,self.out]}
        targets=surfaces[mode]
        for a,b,name in zip(targets,targets[1:],PASSES[mode]):
            self.pixel(name,a,b)

    def record(self,mode,repeat=1):
        if repeat<=0:raise ValueError('repeats')
        real=self.ctx
        try:
            self.ctx=self.defer
            for i in range(repeat):
                self.blur(mode)
            out=P()
            ensure(invoke(self.defer,114,I,[I,P],0,ref(out)))
            self.owned.append(out)
            self.jobs[mode]=out
        finally:
            self.ctx=real

    def play(self,mode):
        self.do(58,[P,I],self.jobs[mode],0)

    def show(self,which='composite'):
        if which=='composite':
            self.pixel('View',self.source,self.display,self.out)
        elif which=='field':
            self.pixel('Isolate',self.out,self.display)
        elif which=='source':
            self.pixel('Isolate',self.source,self.display)
        elif which=='clear':
            self.do(50,[P,P],self.out.rtv,ref((F*4)(0,0,0,0)))
            self.pixel('View',self.source,self.display,self.out)
        else:
            raise ValueError(which)
        return self.display.read(self)

    def statistics(self,mode):
        stats=self.query(4)
        self.do(27,[P],stats)
        self.play(mode)
        self.do(28,[P],stats)
        self.do(111,[])
        val=self.get(stats,Stats())
        return {k:getattr(val,k) for k,_ in val._fields_}

    def ops(self):
        data={}
        for name,text in self.asm.items():
            ops=re.findall(r'^\s*(ld_indexable|ld_structured|sample_l_indexable|sync\w*|store_uav_typed|store_structured|dcl_tgsm_raw|dcl_tgsm_structured)\b',text,re.M)
            data[name]={k:ops.count(k) for k in sorted(set(ops))}
        return data

if __name__=='__main__':
    from PIL import Image
    with Stage(sys.argv[1] if len(sys.argv)>1 else 'auto',(960,540)) as g:
        print(g.info,g.sparks)
        print(g.ops())
        for name in NAMES:
            g.record(name)
            print(name,g.statistics(name))
            if len(sys.argv)>2:
                Image.frombytes('RGBA',(g.w,g.h),g.show()).save(Path(sys.argv[2])/(name+'.png'))
