// Native, optional WebGL2 layer. Buttons below it remain the interactive
// surface and a complete CSS 3D renderer on low power or unsupported devices.
const vert = `#version 300 es
in vec3 local;
in vec2 uv;
in vec2 bevel;
uniform vec2 viewport;
uniform float lens;
uniform vec3 anchor;
uniform vec3 basisX;
uniform vec3 basisY;
uniform vec3 basisZ;
out vec2 sampleAt;
out vec2 face;
out vec2 edge;
void main(){
  vec3 p = anchor + local.x * basisX + local.y * basisY + local.z * basisZ;
  float w = 1.0 - p.z/lens;
  gl_Position = vec4(p.xy * vec2(2.,-2.) / viewport, 0., w);
  sampleAt = uv;
  face = local.xy;
  edge = bevel;
}`;

const frag = `#version 300 es
precision highp float;
uniform sampler2D photo;
uniform vec4 light;
uniform float alpha;
in vec2 sampleAt;
in vec2 face;
in vec2 edge;
out vec4 outColor;
void main(){
  // Use the existing mip chain for softer detail on the rear of the helix.
  vec3 color = texture(photo, sampleAt, light.w).rgb;
  // Raking light follows the raised detail of the actual photograph.
  // The sweep is tied to yaw; it never loops over a stationary object.
  float relief = dot(color-textureOffset(photo,sampleAt,ivec2(1,1)).rgb, vec3(.24,.55,.21)) * max(0., 1.-light.w);
  float beam = face.x + .51 * face.y - light.x;
  float sheen = exp(-beam*beam*21.) + .28*exp(-pow(abs(beam+.32),2.)*150.);
  float spec = sheen * (.072 + .17*light.y) * smoothstep(.18,.92,color.r);
  vec3 metal = color * (light.z + .28*relief) + spec * vec3(1.,.976,.929);
  // Shade the rolled lip and the extruded wall using the rim of the photo.
  metal = metal * edge.x + edge.y * vec3(1.,.976,.929);
  outColor = vec4(clamp(metal, 0., 1.), alpha);
}`;

function program(gl) {
  const p = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, vert],[gl.FRAGMENT_SHADER, frag]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    const reason = gl.getProgramInfoLog(p);
    gl.deleteProgram(p);
    throw new Error(reason);
  }
  gl.useProgram(p);
  return p;
}

function geometry(gl, program, shape, image) {
  const data = [];
  const [u,v,du,dv] = shape.uv;
  const vertex = ([x,y], [r,z,shade,spec]) => {
    // Use a few pixels inside the contour for the edge, never the background.
    const sample = z < 0 ? .984 : r;
    const intensity = .55 - y*.65 - x*.32;
    data.push(x*r,y*r,z, u+(x*sample+.5)*du,v+(y*sample+.5)*dv, shade, spec*intensity);
  };
  const rings = [
    [.990,-.044,.39,.00], [1,-.038,.53,.015], [1,-.012,.75,.025],
    [.998,-.006,.87,.19], [.991,0,1,0]
  ];
  const rim = rings[rings.length-1];
  shape.points.forEach((a,i,points) => {
    const b = points[(i+1)%points.length];
    for (let j=1;j<rings.length;j++) {
      const back=rings[j-1], front=rings[j];
      vertex(a,back); vertex(b,back); vertex(a,front);
      vertex(a,front); vertex(b,back); vertex(b,front);
    }
    vertex([0,0],rim); vertex(a,rim); vertex(b,rim);
  });

  const vao=gl.createVertexArray(), buffer=gl.createBuffer(), texture=gl.createTexture();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
  for(const [name,size,start] of [['local',3,0],['uv',2,3],['bevel',2,5]]){
    const loc=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,size,gl.FLOAT,false,28,start*4);
  }
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,image);
  gl.generateMipmap(gl.TEXTURE_2D);
  return {vao,buffer,texture,count:data.length/7};
}

export function makeRelief(canvas, pieces) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:false,stencil:false,powerPreference:'low-power'});
  if (!gl) return null;
  const p=program(gl);
  const models=pieces.map(item=>geometry(gl,p,item.shape,item.image));
  const uniform=name=>gl.getUniformLocation(p,name);
  const viewport=uniform('viewport'), lens=uniform('lens'), anchor=uniform('anchor');
  const bx=uniform('basisX'), by=uniform('basisY'), bz=uniform('basisZ');
  const light=uniform('light'), alpha=uniform('alpha');
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.CULL_FACE);
  gl.frontFace(gl.CW);
  return {
    resize(w,h,perspective) {
      const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(2200000/(w*h)));
      canvas.width=Math.round(w*ratio);
      canvas.height=Math.round(h*ratio);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform2f(viewport,w,h);
      gl.uniform1f(lens,perspective);
    },
    draw(sorted) {
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const item of sorted) {
        const {index,x,y,z,yaw,pitch,roll,width,height,opacity,beam,speed,shade}=item;
        if(opacity<=.002) continue;
        const mesh=models[index];
        const cy=Math.cos(yaw), sy=Math.sin(yaw), cx=Math.cos(pitch), sx=Math.sin(pitch);
        const cz=Math.cos(roll), sz=Math.sin(roll);
        // Rz * Rx * Ry in the same pixel coordinates as CSS perspective.
        gl.uniform3f(bx,width*(cz*cy-sz*sx*sy),width*(sz*cy+cz*sx*sy),-width*cx*sy);
        gl.uniform3f(by,-height*sz*cx,height*cz*cx,height*sx);
        gl.uniform3f(bz,width*(cz*sy+sz*sx*cy),width*(sz*sy-cz*sx*cy),width*cx*cy);
        gl.uniform3f(anchor,x,y,z);
        gl.uniform4f(light,beam,speed,shade,item.blur ?? 0);
        gl.uniform1f(alpha,opacity);
        gl.bindVertexArray(mesh.vao);
        gl.bindTexture(gl.TEXTURE_2D,mesh.texture);
        gl.drawArrays(gl.TRIANGLES,0,mesh.count);
      }
    },
    dispose() {
      for(const {vao,buffer,texture} of models){
        gl.deleteVertexArray(vao);gl.deleteBuffer(buffer);gl.deleteTexture(texture);
      }
      gl.deleteProgram(p);
    }
  };
}
