'use strict';
// Positions use the reference holes in Anne's print files. The linkage is for display.
const anneModel=(()=>{
  const {matrix}=modelView;
  const {sin,cos,PI}=Math,rad=PI/180;
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const palette={
    1:[.24,.44,.54],2:[.96,.62,.30],3:[1,.71,.39],4:[.29,.28,.35],
    5:[.90,.43,.19],6:[.18,.56,.57],7:[.12,.33,.48],8:[.23,.24,.29],
    9:[.20,.21,.25],10:[.65,.69,.70],11:[.41,.45,.50]
  };
  const add=(p,d,k=1)=>p.map((v,i)=>v+k*d[i]);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=v=>v.map(x=>x/Math.hypot(...v));
  const axle=(angle,r,x)=>[x,-1+r*cos(angle),26+r*sin(angle)];
  function assemble(draw,turn){
    const angle=2*PI*turn;
    draw(1,matrix(X,Y,Z,[0,0,0]));
    draw(2,matrix(X,Y,Z,[0,0,8]));

    // The A3 axle is at y=18, z=10. A2's bearing is 50.7 above its feet.
    const lift=.5-.5*cos(angle);
    const nod=(-3+20*lift)*rad;
    const forward=[0,cos(nod),sin(nod)],up=[0,-sin(nod),cos(nod)];
    const hinge=[0,-21.4,58.7];
    const headPoint=(y,z)=>add(add(hinge,forward,y),up,z);
    draw(3,matrix(X,forward,up,headPoint(-18,-10)));
    draw(4,matrix(X,forward,up,headPoint(-9,-27)));
    draw(11,matrix(Y,Z,X,[-26,-21.4,58.7]));
    draw(11,matrix(Y,Z,X,[10,-21.4,58.7]));

    // Two eccentric cams on the same shaft, separated by a quarter turn.
    const spin=(a,p)=>matrix([0,cos(a),sin(a)],[0,-sin(a),cos(a)],X,p);
    const second=angle+PI/2;
    for(const [x,a] of [[0,angle],[27,second]])draw(6,spin(a,axle(a,-1.5,x-3)));
    for(const x of [-35,-11,3,16])draw(10,spin(angle,[x,-1,26]));
    draw(7,spin(angle,[43,-1,26]));
    draw(11,spin(angle,[33,-1,26]));
    const follower=headPoint(-9,-22.2);
    const rocker=unit(add(follower,[0,-19,17],-1));
    draw(8,matrix(rocker,cross(X,rocker),X,[-2.5,-19,17]));
    draw(11,matrix(Y,Z,X,add(follower,X,-8)));

    // Keep A9's two holes 44 mm apart. The driven end of A5 is (8,7)
    // from its pivot on the round pedestal. Solve the small swing branch.
    const drive=axle(second,-1.5,27);
    const joint=a=>[8*cos(a)-7*sin(a),30+8*sin(a)+7*cos(a),12];
    let lo=-.65,hi=.65;
    for(let i=0;i<16;i++){
      const m=(lo+hi)/2;
      if(Math.hypot(...add(joint(m),drive,-1))<44)lo=m;
      else hi=m;
    }
    const wag=(lo+hi)/2;
    const across=[cos(wag),sin(wag),0],along=[-sin(wag),cos(wag),0];
    draw(5,matrix(across,along,Z,add(add([0,30,14],across,6.982),along,18)));
    draw(11,matrix(X,Y,Z,[0,30,4]));
    const end=joint(wag);
    draw(11,matrix(X,Y,Z,add(end,Z,-6)));
    const axis=unit(add(end,drive,-1)),side=unit(cross(Z,axis)),normal=cross(axis,side);
    draw(9,matrix(axis,side,normal,add(add(drive,axis,22),normal,-2)));
  }
  return {
    lamp:false,geometry:anneMeshes,palette,assemble,view:[-.94,.36],rear:[.78,.75],
    center:[2,0,43],span:[175,158],handle:turn=>axle(2*PI*turn,-8,62),
    alt:'Anne, an orange mechanical cat on a blue base. Turn the crank to make her nod and wag her tail.'
  };
})();
