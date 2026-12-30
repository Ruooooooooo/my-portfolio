"""附录 A02。Python 3 + NumPy；运行本文件只向终端打印。
列向量约定。坐标看作浮点数，像素与格数分开。
"""
import numpy as np
np.set_printoptions(precision=6, suppress=True)
def agree(a, b):
    np.testing.assert_allclose(a,b,rtol=1e-10,atol=1e-10)
M=np.array([[100.,60.],[0.,80.]])
d=np.array([100.,0.])
projections=(M.T@d)/np.sum(M**2,axis=0)
print("independent measurements",projections,"back",M@projections)
rows=np.linalg.solve(M,np.eye(2))
agree(rows@M,np.eye(2))
agree(np.linalg.norm(M@projections-d),60)
print("dual rows",rows)
Q,R=np.linalg.qr(M)
U,s,Vt=np.linalg.svd(M,full_matrices=False)
agree(Q.T@Q,np.eye(2))
agree(Q@R,M)
agree((U*s)@Vt,M)
for screen,expected in [([100,0],[1,0]),([110,40],[.8,.5]),([-40,80],[-1,1])]:
    screen=np.asarray(screen)
    agree(np.linalg.solve(M,screen),expected)
    agree(np.linalg.solve(R,Q.T@screen),expected)
    agree(Vt.T@((U.T@screen)/s),expected)
    agree(rows@screen,expected)
print("singular values",s,"condition",np.linalg.cond(M))
assert abs(np.linalg.cond(M)-2)<1e-9
for alpha in [30,5,1,0]:
    t=np.deg2rad(alpha)
    X=100*np.array([[1,np.cos(t)],[0,np.sin(t)]])
    steps=np.linalg.svd(X,compute_uv=False)
    if alpha:
        print(alpha, "vertical pixel",np.linalg.solve(X,[0,1]),"maximum",1/steps[-1])
    else:
        assert np.linalg.matrix_rank(X)==1
        print("same direction",np.linalg.pinv(X)@np.array([100.,1.]))
X=np.array([[100.,200.],[0.,0.]])
y=np.array([100.,1.])
P=np.linalg.pinv(X)
agree(P@y,[.2,.4])
agree(X@P@X,X)
agree(P@X@P,P)
agree((X@P).T,X@P)
agree((P@X).T,P@X)
# 希望尽可能保留上一次的格数。代价 = 屏幕误差平方 + λ² × 偏离平方。
prior=np.array([1.,0.])
lam=4.
z=np.linalg.lstsq(np.vstack((X,lam*np.eye(2))),np.r_[y,lam*prior],rcond=None)[0]
agree(z,prior)
print("minimum norm",P@y,"keep prior",z)
H=np.array([[1.,0.],[0.,1.],[1.,1.]])
b=np.array([.8,.5,1.6])
for weights,expected in [([1,1,1],[.9,.6]),([1,1,.25],[.85,.55])]:
    W=np.diag(weights)
    root=np.diag(np.sqrt(weights))
    u=np.linalg.lstsq(root@H,root@b,rcond=None)[0]
    err=b-H@u
    agree(u,expected)
    agree(H.T@W@err,[0,0])
    print("weights",weights,"fit",u,"residual",err)
t=np.array([1.,1.])
n=np.array([1.,-1.])
S=np.diag([2.,1.])
agree((S@t)@(S@n),3)
agree((S@t)@np.linalg.solve(S.T,n),0)
for L in [M,np.diag([-2.,1.]),np.array([[1.,.5],[0.,1.]])]:
    U,s,Vt=np.linalg.svd(L)
    O=U@Vt
    A=Vt.T@np.diag(s)@Vt
    agree(O.T@O,np.eye(2))
    agree(A,A.T)
    agree(O@A,L)
    # 只允许 det=+1 的旋转时，对最小奇异值方向修正符号。
    D=np.diag([1.,np.sign(np.linalg.det(O))])
    F=U@D@Vt
    agree(np.linalg.det(F),1)
    agree(F@(Vt.T@D@np.diag(s)@Vt),L)
    print("polar determinant",np.linalg.det(O),"rotation",F)
print("OK")
