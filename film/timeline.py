# one clock for picture and sound: (name, file, frames, overlap with the previous shot)
CUT=[('A',None,140,0),('B',None,85,0),('E1','v/E1.mp4',62,0),('C0','v/C0.mp4',100,0),('C1','v/C1.mp4',75,12),('C2','v/C2.mp4',75,12),('C3','v/C3.mp4',90,12),('E2','v/E2.mp4',130,0),('N','v/N.mp4',115,0),('blk1',None,14,0),
('E3','v/E3.mp4',72,0),('T1','v/T1.mp4',125,0),('T2','v/T2.mp4',105,0),('K','v/K.mp4',60,0),('H1','v/H1.mp4',165,0),('H2','v/H2.mp4',85,12),('H3','v/H3.mp4',165,12),('blk2',None,12,0),
('E4','v/E4.mp4',75,0),('F1','v/F1.mp4',120,0),('F2','v/F2.mp4',113,0),('E5','v/E5.mp4',115,0),('F4','v/F4.mp4',150,0),('W','v/W.mp4',113,0),('S0','v/S0.mp4',150,0),('S1','v/S1.mp4',365,0),('S2','v/S2.mp4',300,0),('blk3',None,50,0)]
S={};L={};f=0
for n,_,d,o in CUT:
    f-=o;S[n]=f/25;L[n]=d/25;f+=d
TOTAL=f/25
if __name__=='__main__':
    for n in S:print(n,S[n],L[n])
    print(TOTAL)
