# realistic version: one clock for picture and sound, 24 fps. name, seconds, dissolve with the previous shot
CUT=[('A',5.25,0),('B',3.875,0),('E1',2.9167,0),('C0',3.9167,0),('C',7.9167,.5),('E2',4.9583,0),('N',3.9583,0),('blk1',.625,0),
('E3',2.9583,0),('T1',3.5833,0),('T2',3.9167,0),('K',2.9583,0),('H1',4.9583,0),('H2',3.9167,.6667),('H3',5.9583,.5),('blk2',.5833,0),
('E4',2.5833,0),('F2',3.6667,0),('E5',3.75,0),('F4',5.875,0),('W',3.9583,0),('S0',6.25,0),('S1',15.2083,0),('S2',12.5,0),('blk3',2,0)]
S={};L={};t=0
for n,d,o in CUT:
    d=round(d*24)/24;o=round(o*24)/24;t-=o;S[n]=t;L[n]=d;t+=d
TOTAL=t
if __name__=='__main__':
    for n in S:print(n,round(S[n],2),round(L[n],2))
    print(TOTAL)
