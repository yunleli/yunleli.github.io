'use strict';
// Exhale uses Yunle’s printable parts. Only the transforms change as the ring slides.
const exhaleModel = (()=>{
  const rad=Math.PI/180, {sin,cos,sqrt}=Math;
  const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
  const {matrix}=modelView;
  const pivot=82, radius=14, ring=19.5;
  function pose(angle){
    const c=cos(angle),s=sin(angle);
    const linkR=radius+17.92*c-.30*s,linkZ=pivot+17.92*s+.30*c;
    const dr=linkR-ring,dz=sqrt(48*48-dr*dr);
    return {c,s,linkR,linkZ,dr,dz,height:linkZ-dz};
  }
  // Solve the B3-B6 linkage from ring travel. Downward motion opens all six petals.
  const closed=63*rad,wide=21*rad,high=pose(closed).height,low=pose(wide).height;
  function fromRing(open){
    const height=high+open*(low-high);
    let a=wide,b=closed;
    for(let i=0;i<18;i++){
      const m=(a+b)/2;
      if(pose(m).height<height)a=m;
      else b=m;
    }
    return pose((a+b)/2);
  }
  function assemble(draw,open){
    const {c,s,linkR,linkZ,dr,dz,height}=fromRing(open);
    const fixed=(id,z)=>draw(id,matrix(X,Y,Z,[0,0,z]));
    fixed(1,0);
    fixed(2,10);
    fixed(4,pivot-8);
    fixed(5,height-7.2);
    for(let i=0;i<6;i++){
      const azimuth=i*Math.PI/3, a=cos(azimuth), b=sin(azimuth);
      const tangent=[-b,a,0];
      const vector=(r,z,t=0)=>[r*a-t*b,r*b+t*a,z];
      // Move the printed hinge at (0, -25.9, 5.6) onto its pin, then pivot the petal.
      draw(3,matrix(tangent,vector(c,s),vector(s,-c),
        vector(radius+25.9*c-5.6*s,pivot+25.9*s+5.6*c)));
      draw(6,matrix(vector(dr/48,dz/48),vector(dz/48,-dr/48),tangent,
        vector((ring+linkR)/2,(height+linkZ)/2,-2)));
      for(const [r,z] of [[radius,pivot],[linkR,linkZ],[ring,height]]){
        draw(9,matrix(vector(1,0),Z,tangent,vector(r,z,-7)));
      }
    }
    // Draw the translucent diffuser after the opaque parts.
    fixed(8,31);
  }
  const palette={
    1:[.22,.35,.44],2:[.50,.65,.66],3:[.87,.26,.39],4:[.16,.53,.55],
    5:[.98,.54,.14],6:[.15,.18,.22],8:[1,.77,.31],9:[.78,.71,.65]
  };
  return {
    lamp:true,geometry:exhaleMeshes,palette,assemble,view:[.14,.47],center:[0,0,58],span:[154,179],
    alt:'Exhale, a flower lamp with six hinged petals. Pull its orange ring down to open it.',
    handle:(open,yaw)=>[19*cos(yaw),19*sin(yaw),fromRing(open).height-2]
  };
})();
