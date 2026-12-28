import{a as za,b as Hi}from"./giris-chunk-OQC7M2WL.js";import{$ as ya,A as da,Aa as Ua,B as L,C as ma,Ca as Aa,D as _i,Da as pt,E as se,F as B,G as pa,H as ze,I as va,J as j,K as ut,L as ht,M as Ui,N as Rt,O as I,P as ft,Q,R as V,S as Ct,T as ga,U as dt,V as xa,W as Ma,X as Ta,Y as Sa,Z as Ea,_ as Zt,a as ea,aa as wa,ba as Xt,ca as $t,d as ve,da as Ai,e as Qt,ea as ba,f as ta,g as bt,h as Pt,i as Ri,j as Ci,ja as Pa,k as ia,l as aa,la as Dt,m as oa,ma as Ra,n as Kt,o as sa,oa as zi,p as ra,pa as Ca,q as ct,qa as Jt,r as Di,s as na,t as oe,u as la,ua as Da,v as ca,va as mt,w as ua,wa as $e,x as ha,xa as _a,ya as Ni,z as fa,za as ki}from"./giris-chunk-727NSSWG.js";import"./giris-chunk-VWEQFOM3.js";var _t=class l extends I{constructor(e,t={}){super(e),this.isReflector=!0,this.type="Reflector",this.camera=new Ct;let o=this,s=t.color!==void 0?new j(t.color):new j(8355711),i=t.textureWidth||512,n=t.textureHeight||512,c=t.clipBias||0,v=t.shader||l.ReflectorShader,u=t.multisample!==void 0?t.multisample:4,f=new ga,d=new B,M=new B,T=new B,g=new ze,C=new B(0,0,-1),E=new _i,P=new B,A=new B,D=new _i,w=new ze,y=this.camera,N=new se(i,n,{samples:u,type:oe}),R=new V({name:v.name!==void 0?v.name:"unspecified",uniforms:Q.clone(v.uniforms),fragmentShader:v.fragmentShader,vertexShader:v.vertexShader});R.uniforms.tDiffuse.value=N.texture,R.uniforms.color.value=s,R.uniforms.textureMatrix.value=w,this.material=R,this.onBeforeRender=function(b,_,U){if(M.setFromMatrixPosition(o.matrixWorld),T.setFromMatrixPosition(U.matrixWorld),g.extractRotation(o.matrixWorld),d.set(0,0,1),d.applyMatrix4(g),P.subVectors(M,T),P.dot(d)>0)return;P.reflect(d).negate(),P.add(M),g.extractRotation(U.matrixWorld),C.set(0,0,-1),C.applyMatrix4(g),C.add(T),A.subVectors(M,C),A.reflect(d).negate(),A.add(M),y.position.copy(P),y.up.set(0,1,0),y.up.applyMatrix4(g),y.up.reflect(d),y.lookAt(A),y.far=U.far,y.updateMatrixWorld(),y.projectionMatrix.copy(U.projectionMatrix),w.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),w.multiply(y.projectionMatrix),w.multiply(y.matrixWorldInverse),w.multiply(o.matrixWorld),f.setFromNormalAndCoplanarPoint(d,M),f.applyMatrix4(y.matrixWorldInverse),E.set(f.normal.x,f.normal.y,f.normal.z,f.constant);let S=y.projectionMatrix;D.x=(Math.sign(E.x)+S.elements[8])/S.elements[0],D.y=(Math.sign(E.y)+S.elements[9])/S.elements[5],D.z=-1,D.w=(1+S.elements[10])/S.elements[14],E.multiplyScalar(2/E.dot(D)),S.elements[2]=E.x,S.elements[6]=E.y,S.elements[10]=E.z+1-c,S.elements[14]=E.w,o.visible=!1;let k=b.getRenderTarget(),W=b.xr.enabled,re=b.shadowMap.autoUpdate;b.xr.enabled=!1,b.shadowMap.autoUpdate=!1,b.setRenderTarget(N),b.state.buffers.depth.setMask(!0),b.autoClear===!1&&b.clear(),b.render(_,y),b.xr.enabled=W,b.shadowMap.autoUpdate=re,b.setRenderTarget(k);let X=U.viewport;X!==void 0&&b.state.viewport(X),o.visible=!0},this.getRenderTarget=function(){return N},this.dispose=function(){N.dispose(),o.material.dispose()}}};_t.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
		uniform mat4 textureMatrix;
		varying vec4 vUv;

		#include <common>
		#include <logdepthbuf_pars_vertex>

		void main() {

			vUv = textureMatrix * vec4( position, 1.0 );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

			#include <logdepthbuf_vertex>

		}`,fragmentShader:`
		uniform vec3 color;
		uniform sampler2D tDiffuse;
		varying vec4 vUv;

		#include <logdepthbuf_pars_fragment>

		float blendOverlay( float base, float blend ) {

			return( base < 0.5 ? ( 2.0 * base * blend ) : ( 1.0 - 2.0 * ( 1.0 - base ) * ( 1.0 - blend ) ) );

		}

		vec3 blendOverlay( vec3 base, vec3 blend ) {

			return vec3( blendOverlay( base.r, blend.r ), blendOverlay( base.g, blend.g ), blendOverlay( base.b, blend.b ) );

		}

		void main() {

			#include <logdepthbuf_fragment>

			vec4 base = texture2DProj( tDiffuse, vUv );
			gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>

		}`};var Ye={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Z=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},io=new Ma(-1,1,1,-1,0,1),Fi=class extends Rt{constructor(){super(),this.setAttribute("position",new Ui([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Ui([0,2,0,0,2,0],2))}},ao=new Fi,Pe=class{constructor(e){this._mesh=new I(ao,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,io)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var Je=class extends Z{constructor(e,t){super(),this.textureID=t!==void 0?t:"tDiffuse",e instanceof V?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=Q.clone(e.uniforms),this.material=new V({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new Pe(this.material)}render(e,t,o){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=o.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var Ut=class extends Z{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,o){let s=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let n,c;this.inverse?(n=0,c=1):(n=1,c=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),i.buffers.stencil.setFunc(s.ALWAYS,n,4294967295),i.buffers.stencil.setClear(c),i.buffers.stencil.setLocked(!0),e.setRenderTarget(o),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(s.EQUAL,1,4294967295),i.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),i.buffers.stencil.setLocked(!0)}},ei=class extends Z{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var ti=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let o=e.getSize(new L);this._width=o.width,this._height=o.height,t=new se(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:oe}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Je(Ye),this.copyPass.material.blending=ve,this.clock=new Ua}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());let t=this.renderer.getRenderTarget(),o=!1;for(let s=0,i=this.passes.length;s<i;s++){let n=this.passes[s];if(n.enabled!==!1){if(n.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),n.render(this.renderer,this.writeBuffer,this.readBuffer,e,o),n.needsSwap){if(o){let c=this.renderer.getContext(),v=this.renderer.state.buffers.stencil;v.setFunc(c.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),v.setFunc(c.EQUAL,1,4294967295)}this.swapBuffers()}Ut!==void 0&&(n instanceof Ut?o=!0:n instanceof ei&&(o=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new L);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let o=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(o,s),this.renderTarget2.setSize(o,s);for(let i=0;i<this.passes.length;i++)this.passes[i].setSize(o,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var ii=class extends Z{constructor(e,t,o=null,s=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=o,this.clearColor=s,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new j}render(e,t,o){let s=e.autoClear;e.autoClear=!1;let i,n;this.overrideMaterial!==null&&(n=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:o),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=n),e.autoClear=s}};var At={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new L},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new ze},cameraProjectionMatrixInverse:{value:new ze},cameraWorldMatrix:{value:new ze},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new B(-1,-1,-1)},sceneBoxMax:{value:new B(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;		
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif
		
		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {  
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {   
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}
		
		void main() {
			float depth = getDepth(vUv.xy);
			if (depth >= 1.0) {
				discard;
				return;
			}
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif
			
			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {
				
				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w); 
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));
				
				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));
				
				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);	

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}		

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);		
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},zt={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},ai={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function Na(l=5){let e=Math.floor(l)%2===0?Math.floor(l)+1:Math.floor(l),t=oo(e),o=t.length,s=new Uint8Array(o*4);for(let n=0;n<o;++n){let c=t[n],v=2*Math.PI*c/o,u=new B(Math.cos(v),Math.sin(v),0).normalize();s[n*4]=(u.x*.5+.5)*255,s[n*4+1]=(u.y*.5+.5)*255,s[n*4+2]=127,s[n*4+3]=255}let i=new $t(s,e,e);return i.wrapS=ct,i.wrapT=ct,i.needsUpdate=!0,i}function oo(l){let e=Math.floor(l)%2===0?Math.floor(l)+1:Math.floor(l),t=e*e,o=Array(t).fill(0),s=Math.floor(e/2),i=e-1;for(let n=1;n<=t;){if(s===-1&&i===e?(i=e-2,s=0):(i===e&&(i=0),s<0&&(s=e-1)),o[s*e+i]!==0){i-=2,s++;continue}else o[s*e+i]=n++;i++,s--}return o}var Nt={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:Oi(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new L},cameraProjectionMatrixInverse:{value:new ze},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;
		
		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition(const in vec2 screenPosition, const in float depth) {
			vec4 clipSpacePosition = vec4(vec3(screenPosition, depth) * 2.0 - 1.0, 1.0);
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}
		
		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1    
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1    
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);
			
			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;
		
			denoised += w * neighborColor;
			totalWeight += w;
		}
		
		void main() {
			float depth = getDepth(vUv.xy);	
			vec3 viewNormal = getViewNormal(vUv);	
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);
		
			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}
		
			if (totalWeight > 0.) { 
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function Oi(l,e,t){let o=so(l,e,t),s="vec3[SAMPLES](";for(let i=0;i<l;i++){let n=o[i];s+=`vec3(${n.x}, ${n.y}, ${n.z})${i<l-1?",":")"}`}return s}function so(l,e,t){let o=[];for(let s=0;s<l;s++){let i=2*Math.PI*e*s/l,n=Math.pow(s/(l-1),t);o.push(new B(Math.cos(i),Math.sin(i),n))}return o}var oi=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}dot(e,t,o){return e[0]*t+e[1]*o}dot3(e,t,o,s){return e[0]*t+e[1]*o+e[2]*s}dot4(e,t,o,s,i){return e[0]*t+e[1]*o+e[2]*s+e[3]*i}noise(e,t){let o,s,i,n=.5*(Math.sqrt(3)-1),c=(e+t)*n,v=Math.floor(e+c),u=Math.floor(t+c),f=(3-Math.sqrt(3))/6,d=(v+u)*f,M=v-d,T=u-d,g=e-M,C=t-T,E,P;g>C?(E=1,P=0):(E=0,P=1);let A=g-E+f,D=C-P+f,w=g-1+2*f,y=C-1+2*f,N=v&255,R=u&255,b=this.perm[N+this.perm[R]]%12,_=this.perm[N+E+this.perm[R+P]]%12,U=this.perm[N+1+this.perm[R+1]]%12,S=.5-g*g-C*C;S<0?o=0:(S*=S,o=S*S*this.dot(this.grad3[b],g,C));let k=.5-A*A-D*D;k<0?s=0:(k*=k,s=k*k*this.dot(this.grad3[_],A,D));let W=.5-w*w-y*y;return W<0?i=0:(W*=W,i=W*W*this.dot(this.grad3[U],w,y)),70*(o+s+i)}noise3d(e,t,o){let s,i,n,c,u=(e+t+o)*.3333333333333333,f=Math.floor(e+u),d=Math.floor(t+u),M=Math.floor(o+u),T=1/6,g=(f+d+M)*T,C=f-g,E=d-g,P=M-g,A=e-C,D=t-E,w=o-P,y,N,R,b,_,U;A>=D?D>=w?(y=1,N=0,R=0,b=1,_=1,U=0):A>=w?(y=1,N=0,R=0,b=1,_=0,U=1):(y=0,N=0,R=1,b=1,_=0,U=1):D<w?(y=0,N=0,R=1,b=0,_=1,U=1):A<w?(y=0,N=1,R=0,b=0,_=1,U=1):(y=0,N=1,R=0,b=1,_=1,U=0);let S=A-y+T,k=D-N+T,W=w-R+T,re=A-b+2*T,X=D-_+2*T,xe=w-U+2*T,Fe=A-1+3*T,Oe=D-1+3*T,H=w-1+3*T,Re=f&255,ne=d&255,Me=M&255,Qe=this.perm[Re+this.perm[ne+this.perm[Me]]]%12,Ce=this.perm[Re+y+this.perm[ne+N+this.perm[Me+R]]]%12,Ie=this.perm[Re+b+this.perm[ne+_+this.perm[Me+U]]]%12,et=this.perm[Re+1+this.perm[ne+1+this.perm[Me+1]]]%12,fe=.6-A*A-D*D-w*w;fe<0?s=0:(fe*=fe,s=fe*fe*this.dot3(this.grad3[Qe],A,D,w));let Te=.6-S*S-k*k-W*W;Te<0?i=0:(Te*=Te,i=Te*Te*this.dot3(this.grad3[Ce],S,k,W));let Se=.6-re*re-X*X-xe*xe;Se<0?n=0:(Se*=Se,n=Se*Se*this.dot3(this.grad3[Ie],re,X,xe));let $=.6-Fe*Fe-Oe*Oe-H*H;return $<0?c=0:($*=$,c=$*$*this.dot3(this.grad3[et],Fe,Oe,H)),32*(s+i+n+c)}noise4d(e,t,o,s){let i=this.grad4,n=this.simplex,c=this.perm,v=(Math.sqrt(5)-1)/4,u=(5-Math.sqrt(5))/20,f,d,M,T,g,C=(e+t+o+s)*v,E=Math.floor(e+C),P=Math.floor(t+C),A=Math.floor(o+C),D=Math.floor(s+C),w=(E+P+A+D)*u,y=E-w,N=P-w,R=A-w,b=D-w,_=e-y,U=t-N,S=o-R,k=s-b,W=_>U?32:0,re=_>S?16:0,X=U>S?8:0,xe=_>k?4:0,Fe=U>k?2:0,Oe=S>k?1:0,H=W+re+X+xe+Fe+Oe,Re=n[H][0]>=3?1:0,ne=n[H][1]>=3?1:0,Me=n[H][2]>=3?1:0,Qe=n[H][3]>=3?1:0,Ce=n[H][0]>=2?1:0,Ie=n[H][1]>=2?1:0,et=n[H][2]>=2?1:0,fe=n[H][3]>=2?1:0,Te=n[H][0]>=1?1:0,Se=n[H][1]>=1?1:0,$=n[H][2]>=1?1:0,Ft=n[H][3]>=1?1:0,Ee=_-Re+u,Be=U-ne+u,tt=S-Me+u,Ve=k-Qe+u,F=_-Ce+2*u,it=U-Ie+2*u,at=S-et+2*u,J=k-fe+2*u,ot=_-Te+3*u,Mt=U-Se+3*u,st=S-$+3*u,De=k-Ft+3*u,rt=_-1+4*u,nt=U-1+4*u,Tt=S-1+4*u,St=k-1+4*u,Ke=E&255,le=P&255,Le=A&255,Ge=D&255,Ot=c[Ke+c[le+c[Le+c[Ge]]]]%32,It=c[Ke+Re+c[le+ne+c[Le+Me+c[Ge+Qe]]]]%32,ui=c[Ke+Ce+c[le+Ie+c[Le+et+c[Ge+fe]]]]%32,hi=c[Ke+Te+c[le+Se+c[Le+$+c[Ge+Ft]]]]%32,Bt=c[Ke+1+c[le+1+c[Le+1+c[Ge+1]]]]%32,de=.6-_*_-U*U-S*S-k*k;de<0?f=0:(de*=de,f=de*de*this.dot4(i[Ot],_,U,S,k));let Ze=.6-Ee*Ee-Be*Be-tt*tt-Ve*Ve;Ze<0?d=0:(Ze*=Ze,d=Ze*Ze*this.dot4(i[It],Ee,Be,tt,Ve));let me=.6-F*F-it*it-at*at-J*J;me<0?M=0:(me*=me,M=me*me*this.dot4(i[ui],F,it,at,J));let _e=.6-ot*ot-Mt*Mt-st*st-De*De;_e<0?T=0:(_e*=_e,T=_e*_e*this.dot4(i[hi],ot,Mt,st,De));let ce=.6-rt*rt-nt*nt-Tt*Tt-St*St;return ce<0?g=0:(ce*=ce,g=ce*ce*this.dot4(i[Bt],rt,nt,Tt,St)),27*(f+d+M+T+g)}};var kt=class l extends Z{constructor(e,t,o,s,i,n,c){super(),this.width=o!==void 0?o:512,this.height=s!==void 0?s:512,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=new Map,this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Na(),this.pdNoiseTexture=this.generateNoise(),this.gtaoRenderTarget=new se(this.width,this.height,{type:oe}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new V({defines:Object.assign({},At.defines),uniforms:Q.clone(At.uniforms),vertexShader:At.vertexShader,fragmentShader:At.fragmentShader,blending:ve,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new _a,this.normalMaterial.blending=ve,this.pdMaterial=new V({defines:Object.assign({},Nt.defines),uniforms:Q.clone(Nt.uniforms),vertexShader:Nt.vertexShader,fragmentShader:Nt.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new V({defines:Object.assign({},zt.defines),uniforms:Q.clone(zt.uniforms),vertexShader:zt.vertexShader,fragmentShader:zt.fragmentShader,blending:ve}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new V({uniforms:Q.clone(Ye.uniforms),vertexShader:Ye.vertexShader,fragmentShader:Ye.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:Ci,blendDst:Pt,blendEquation:bt,blendSrcAlpha:Ri,blendDstAlpha:Pt,blendEquationAlpha:bt}),this.blendMaterial=new V({uniforms:Q.clone(ai.uniforms),vertexShader:ai.vertexShader,fragmentShader:ai.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:ta,blendSrc:Ci,blendDst:Pt,blendEquation:bt,blendSrcAlpha:Ri,blendDstAlpha:Pt,blendEquationAlpha:bt}),this.fsQuad=new Pe(null),this.originalClearColor=new j,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),n!==void 0&&this.updateGtaoMaterial(n),c!==void 0&&this.updatePdMaterial(c)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this.fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e!==void 0?(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1):(this.depthTexture=new Sa,this.depthTexture.format=ua,this.depthTexture.type=la,this.normalRenderTarget=new se(this.width,this.height,{minFilter:Di,magFilter:Di,type:oe,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);let o=this.normalTexture?1:0,s=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=o,this.gtaoMaterial.defines.DEPTH_SWIZZLING=s,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=o,this.pdMaterial.defines.DEPTH_SWIZZLING=s,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Oi(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,o){switch(this._renderGBuffer&&(this.overrideVisibility(),this.renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this.restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this.renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case l.OUTPUT.Off:break;case l.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=o.texture,this.copyMaterial.blending=ve,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=ve,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=ve,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=ve,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=o.texture,this.copyMaterial.blending=ve,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}renderPass(e,t,o,s,i){e.getClearColor(this.originalClearColor);let n=e.getClearAlpha(),c=e.autoClear;e.setRenderTarget(o),e.autoClear=!1,s!=null&&(e.setClearColor(s),e.setClearAlpha(i||0),e.clear()),this.fsQuad.material=t,this.fsQuad.render(e),e.autoClear=c,e.setClearColor(this.originalClearColor),e.setClearAlpha(n)}renderOverride(e,t,o,s,i){e.getClearColor(this.originalClearColor);let n=e.getClearAlpha(),c=e.autoClear;e.setRenderTarget(o),e.autoClear=!1,s=t.clearColor||s,i=t.clearAlpha||i,s!=null&&(e.setClearColor(s),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=c,e.setClearColor(this.originalClearColor),e.setClearAlpha(n)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(o){t.set(o,o.visible),(o.isPoints||o.isLine)&&(o.visible=!1)})}restoreVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(o){let s=t.get(o);o.visible=s}),t.clear()}generateNoise(e=64){let t=new oi,o=e*e*4,s=new Uint8Array(o);for(let n=0;n<e;n++)for(let c=0;c<e;c++){let v=n,u=c;s[(n*e+c)*4]=(t.noise(v,u)*.5+.5)*255,s[(n*e+c)*4+1]=(t.noise(v+e,u)*.5+.5)*255,s[(n*e+c)*4+2]=(t.noise(v,u+e)*.5+.5)*255,s[(n*e+c)*4+3]=(t.noise(v+e,u+e)*.5+.5)*255}let i=new $t(s,e,e,ca,na);return i.wrapS=ct,i.wrapT=ct,i.needsUpdate=!0,i}};kt.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var ka={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new j(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var vt=class l extends Z{constructor(e,t,o,s){super(),this.strength=t!==void 0?t:1,this.radius=o,this.threshold=s,this.resolution=e!==void 0?new L(e.x,e.y):new L(256,256),this.clearColor=new j(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);this.renderTargetBright=new se(i,n,{type:oe}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let d=0;d<this.nMips;d++){let M=new se(i,n,{type:oe});M.texture.name="UnrealBloomPass.h"+d,M.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(M);let T=new se(i,n,{type:oe});T.texture.name="UnrealBloomPass.v"+d,T.texture.generateMipmaps=!1,this.renderTargetsVertical.push(T),i=Math.round(i/2),n=Math.round(n/2)}let c=ka;this.highPassUniforms=Q.clone(c.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new V({uniforms:this.highPassUniforms,vertexShader:c.vertexShader,fragmentShader:c.fragmentShader}),this.separableBlurMaterials=[];let v=[3,5,7,9,11];i=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);for(let d=0;d<this.nMips;d++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(v[d])),this.separableBlurMaterials[d].uniforms.invSize.value=new L(1/i,1/n),i=Math.round(i/2),n=Math.round(n/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let u=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=u,this.bloomTintColors=[new B(1,1,1),new B(1,1,1),new B(1,1,1),new B(1,1,1),new B(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let f=Ye;this.copyUniforms=Q.clone(f.uniforms),this.blendMaterial=new V({uniforms:this.copyUniforms,vertexShader:f.vertexShader,fragmentShader:f.fragmentShader,blending:Qt,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new j,this.oldClearAlpha=1,this.basic=new ut,this.fsQuad=new Pe(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let o=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(o,s);for(let i=0;i<this.nMips;i++)this.renderTargetsHorizontal[i].setSize(o,s),this.renderTargetsVertical[i].setSize(o,s),this.separableBlurMaterials[i].uniforms.invSize.value=new L(1/o,1/s),o=Math.round(o/2),s=Math.round(s/2)}render(e,t,o,s,i){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();let n=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),i&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=o.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=o.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let c=this.renderTargetBright;for(let v=0;v<this.nMips;v++)this.fsQuad.material=this.separableBlurMaterials[v],this.separableBlurMaterials[v].uniforms.colorTexture.value=c.texture,this.separableBlurMaterials[v].uniforms.direction.value=l.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[v]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[v].uniforms.colorTexture.value=this.renderTargetsHorizontal[v].texture,this.separableBlurMaterials[v].uniforms.direction.value=l.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[v]),e.clear(),this.fsQuad.render(e),c=this.renderTargetsVertical[v];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,i&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(o),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=n}getSeperableBlurMaterial(e){let t=[];for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(e*e))/e);return new V({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new L(.5,.5)},direction:{value:new L(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}getCompositeMaterial(e){return new V({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}};vt.BlurDirectionX=new L(1,0);vt.BlurDirectionY=new L(0,1);var Ha={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	
		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var si=class extends Z{constructor(){super();let e=Ha;this.uniforms=Q.clone(e.uniforms),this.material=new Da({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new Pe(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,o){this.uniforms.tDiffuse.value=o.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ma.getTransfer(this._outputColorSpace)===fa&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===ia?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===aa?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===oa?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Kt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===sa?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ra&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var te=(l,e,t)=>new B(l,e,t),{clamp:ke,lerp:ge,smoothstep:La}=da,ro=l=>(l=ke(l,0,1),l*l*l*(l*(l*6-15)+10)),ri=l=>1-(1-ke(l,0,1))**3,li=`
vec3 gokRenk(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.030,.085,.42),vec3(.0075,.019,.125),1.-exp(-y*7.5)); c=mix(c,vec3(.0014,.0026,.014),1.-exp(-y*3.));
  float g=max(dot(normalize(vec3(d.x,d.y*1.6,d.z)),normalize(vec3(.30,.05,-1.))),0.); return c+vec3(.22,.44,1.)*(pow(g,26.)*.55+pow(g,6.)*.13)*exp(-y*4.2); }`,Vi=`bool bozuk(vec3 c){ return any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u))); }
vec3 saglam(vec3 c,vec3 y){ return bozuk(c)?y:min(max(c,vec3(0.)),vec3(40.)); }
`,ci=xa;ci.fog_pars_vertex=`#ifdef USE_FOG
varying float vFogDepth; varying vec3 vYer;
#endif`;ci.fog_vertex=`#ifdef USE_FOG
vFogDepth=-mvPosition.z; { vec4 fw=vec4(transformed,1.);
#ifdef USE_INSTANCING
fw=instanceMatrix*fw;
#endif
vYer=(modelMatrix*fw).xyz; }
#endif`;ci.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor; varying float vFogDepth; varying vec3 vYer; uniform float fogDensity;
`+Vi+li+`
#endif`;ci.fog_fragment=`#ifdef USE_FOG
{ float u=1.-exp(-pow(max(vFogDepth*fogDensity,0.),1.7)); u*=mix(1.,.6,smoothstep(4.,60.,vYer.y)); gl_FragColor.rgb=mix(gl_FragColor.rgb,gokRenk(normalize(vYer-cameraPosition))*.92,u); gl_FragColor.rgb=saglam(gl_FragColor.rgb,vec3(.02,.05,.28)); }
#endif`;var He=(l,e)=>{let t=Math.sin(l*127.1+e*311.7)*43758.5453;return t-Math.floor(t)},Ga=(l,e)=>{let t=Math.floor(l),o=Math.floor(e),s=l-t,i=e-o,n=s*s*(3-2*s),c=i*i*(3-2*i);return ge(ge(He(t,o),He(t+1,o),n),ge(He(t,o+1),He(t+1,o+1),n),c)},Bi=(l,e)=>{let t=.55,o=0,s=1;for(let i=0;i<5;i++)o+=t*(1-Math.abs(Ga(l*s+7.3*i,e*s-3.1*i)*2-1)),s*=2.05,t*=.46;return o},he=te(62,0,-160),Wa=50,Ht=.92,no=(l,e)=>{let t=Math.hypot(l-he.x,e-he.z),o=Math.max(0,1-t/40);return t>40?0:Wa*o**1.32*(.86+.2*Bi(l*.07,e*.07))+o*(Bi(l*.16,e*.16)-.7)*5},ja=(l,e)=>Math.hypot(l/1.12,(Math.min(e,-55)+55)/1.2),Fa=(l,e)=>{let t=La(ja(l,e)-90,-4,74),o=Bi(l*.021,e*.021);return Math.max(-7+t*(6+74*Math.max(0,o-.42)**1.15+6*Ga(l*.09,e*.09)),no(l,e)-2.2*(1-t))},Oa={value:0};function gt(l,{kat:e=.3,guc:t=.5,kes:o=null,sicak:s=null,ic:i=.32,ozel:n=""}={}){return l.onBeforeCompile=c=>{c.uniforms.uKes=o||{value:1e4},c.uniforms.uSicak=s||{value:0},c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
varying vec3 vNW;
#ifdef PRM
attribute vec3 prm; varying vec3 vPrm;
#endif`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
#ifdef USE_INSTANCING
vNW=mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal;
#else
vNW=mat3(modelMatrix)*objectNormal;
#endif
#ifdef PRM
vPrm=prm;
#endif`),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vNW; uniform float uKes,uSicak;
#ifdef PRM
varying vec3 vPrm;
#endif`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
 if(vYer.y>uKes) discard;`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
#ifdef PRM
roughnessFactor=vPrm.x;
#endif`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
#ifdef PRM
metalnessFactor=vPrm.y;
#endif`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        { vec3 nW=normalize(vNW)*(gl_FrontFacing?1.:-1.); ${n||`float ph=vYer.y/${e.toFixed(3)}, a=clamp(1.-fwidth(ph)*1.5,0.,1.);
          #ifdef PRM
          a*=vPrm.z;
          #endif
          float d=1.-abs(nW.y); nW.y+=cos(ph*6.2832)*${t.toFixed(2)}*a*d; diffuseColor.rgb*=1.-.13*a*d*(.5+.5*sin(ph*6.2832+1.2)); nW=normalize(nW);`}
          normal=normalize((viewMatrix*vec4(nW,0.)).xyz); }`).replace("#include <opaque_fragment>",`
        { float k=uKes-vYer.y; if(!gl_FrontFacing&&(uKes<900.||${i.toFixed(2)}>.5)) outgoingLight=diffuseColor.rgb*${i.toFixed(2)}+uSicak*vec3(.2,.06,.02); outgoingLight+=uSicak*(vec3(1.9,.62,.14)*exp(-k*7.)+vec3(.30,.05,.012)*exp(-k*1.5)); }
        #include <opaque_fragment>`)},l.customProgramCacheKey=()=>"pla"+e+t+i+n.length+!!o,l}var Ia=l=>{let e=new Ea({depthPacking:ha,side:2});return e.onBeforeCompile=t=>{t.uniforms.uKes=l,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying float vGy;`).replace("#include <project_vertex>",`#include <project_vertex>
vGy=(modelMatrix*vec4(transformed,1.)).y;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying float vGy; uniform float uKes;`).replace("void main() {",`void main() {
if(vGy>uKes) discard;`)},e},Ba=`
  float ph=vYer.y/${Ht.toFixed(2)}, w=fwidth(ph), a=clamp(1.25-w*1.35,0.,1.), f=fract(ph), yat=sqrt(max(1e-4,1.-nW.y*nW.y)); vec3 yon=normalize(vec3(nW.x,0.,nW.z)+1e-5);
  float eg=yat/max(nW.y,.08), kk=clamp(eg*.62,.16,1.), q=clamp(f/kk,0.,1.)*1.5708; vec3 nB=f<kk?normalize(yon*cos(q)+vec3(0.,sin(q)+.06,0.)):vec3(0.,1.,0.);
  nW=normalize(mix(nW,nB,a*.86)); float no=floor(ph)*${Ht.toFixed(2)}, dal=sin(vYer.x*.07)*1.4+sin(vYer.z*.09+1.)*1.4;
  vec3 r=mix(vec3(.007,.014,.085),vec3(.018,.050,.60),step(3.,no+dal*.3)); r=mix(r,vec3(.17,.36,.92),step(17.,no+dal)); r=mix(r,vec3(.86,.90,1.),step(26.,no+dal));
  diffuseColor.rgb=r*(1.-a*.52*(1.-smoothstep(0.,.20,f))); `;function lo(l){let e=new Aa,t=l.split(" ");for(let o=0;o<t.length;){let s=t[o++],i=()=>+t[o++];s==="M"?e.moveTo(i(),i()):s==="L"?e.lineTo(i(),i()):s==="Q"?e.quadraticCurveTo(i(),i(),i(),i()):s==="C"?e.bezierCurveTo(i(),i(),i(),i(),i(),i()):s==="Z"&&e.currentPath.closePath()}return e.toShapes(!1)}var xt=(l,e,t,o,s,i)=>{let n=new ft(o,s,i);return n.translate(l+o/2,e+s/2,t+i/2),n},ni=24,Ii=1.5;function co(l){let e=l.attributes.position,t=l.attributes.normal;l.computeBoundingBox();let{min:o,max:s}=l.boundingBox,i=(s.z-o.z)*1e-4;for(let n=0;n<e.count;n+=3)for(let[c,v]of[[s.z,1],[o.z,-1]])if([0,1,2].every(u=>Math.abs(e.getZ(n+u)-c)<i)){let[u,f,d,M,T,g]=[0,1,2].flatMap(P=>[e.getX(n+P),e.getY(n+P)]),C=((d-u)*(g-f)-(T-u)*(M-f))*v,E=Math.max(Math.hypot(d-u,M-f),Math.hypot(T-d,g-M),Math.hypot(u-T,f-g));for(let P=0;P<3;P++)t.setXYZ(n+P,0,0,v),C<E*E*.002&&e.setXYZ(n+P,u,f,c)}}function Va(l,e,t,o){let s=[...e],i=[],n=0,c=0,v=0;s.forEach((w,y)=>{let[N,R]=l.g[w];i.push([n,R]);let b=R.match(/-?\d+(\.\d+)?/g).map(Number).filter((_,U)=>!(U%2));y||(c=Math.min(...b)),y===s.length-1&&(v=n+Math.max(...b)),n+=N*1.03});let u=ni/(v-c),f=l.buyuk*u,d=[];for(let[w,y]of i)for(let N of lo(y)){let R=new zi(N,{depth:Ii/u,bevelEnabled:!0,bevelThickness:.09/u,bevelSize:.07/u,bevelOffset:-.07/u,bevelSegments:2,curveSegments:7});co(R),R.translate(w-c,0,0),d.push(R);let b=new Ca(N,7).toNonIndexed();b.translate(w-c,0,(Ii-.02)/u),d.push(b)}let M=pt(d);M.scale(u,u,u),M.translate(-ni/2,t,-Ii/2);let T=7.4,g=.27,C=f*(o?1.13:.95),E=ni-.2,P=-E/2,A=-T,D=[xt(P,t,A,E,C,g),xt(P,t,A,g,C,T),xt(-P-g,t,A,g,C,T),xt(P,t,-g-.1,E,C,g),xt(P,t,A,E,g,T)];for(let w=1;w<5;w++)D.push(xt(P+E/5*w-g/2,t,A,g,C,T));return{harf:M,govde:pt(D),H:f,ust:t+f*(e.includes("\u0130")?1.235:1)}}function uo(){let l=new Zt,e=new mt({color:"#c99a3c",metalness:1,roughness:.27}),t=new mt({color:"#b9c0cc",metalness:1,roughness:.32}),o=new mt({color:"#0c1022",metalness:.2,roughness:.42}),s=new $e({color:"#0b1130",roughness:.3,clearcoat:.8,clearcoatRoughness:.15}),i=(f,d,M=0,T=0,g=0)=>{let C=new I(f,d);return C.position.set(M,T,g),l.add(C),C};i(new Pa([[.13,0],[.2,0],[.62,.62],[.86,.74],[.86,.9]].map(f=>new L(...f)),40),e),i(new Dt(1.02,1.02,.55,6),e,0,1.16),i(new ft(3.1,1.7,2.4),o,.35,2.25),i(new Dt(.27,.27,1.1,20),t,0,3.5);for(let f=0;f<9;f++)i(new Dt(1.32,1.32,.2,40),t,0,4.05+f*.42);i(new Dt(.72,.72,4,24),t,0,5.7),i(new ft(4.6,5.2,1.5),s,0,6.3,-2.1),i(new ft(4.6,1.3,4),s,0,8.6,-.8);let n=new I(new ft(260,.34,.34),t);n.position.set(0,7.2,-3.4),l.add(n);let c=n.clone();c.position.y=5,l.add(c);let v=new I(new Jt(.17,16,10),new ut({color:new j(9,3.4,.9),fog:!1}));v.position.y=-.06,l.add(v);let u=new Ni("#ffd3a3",0,40,1.7);return u.position.set(0,-.1,1.6),l.add(u),l.traverse(f=>{f.isMesh&&f!==v&&f!==n&&f!==c&&(f.castShadow=!0)}),{g:l,kor:v,isik:u,ray:[n,c]}}var qa="varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }";function ho(l){let e=new Xt,t=(i,n,c,v,u,f)=>{let d=new I(new dt(i,n),new ut({color:new j(...f),side:2}));d.position.set(c,v,u),d.lookAt(0,0,0),e.add(d)};e.add(new I(new Jt(50,24,16),new V({side:1,vertexShader:qa,fragmentShader:li+"varying vec3 v; void main(){ vec3 d=normalize(v); gl_FragColor=vec4(gokRenk(d)*1.25+(d.y<0.?vec3(.0,.004,.03):vec3(0.)),1.); }"}))),t(16,22,-26,20,16,[9,10,12]),t(30,5,4,32,6,[6,7,9]),t(5,26,30,10,-8,[1.2,2.6,9]),t(40,2.2,0,3,34,[1.2,1.6,3]);let o=new Ta(l),s=o.fromScene(e,.02).texture;return o.dispose(),s}var fo={uniforms:{tDiffuse:{value:null}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:Vi+"uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; if(bozuk(c)){ vec3 y=vec3(0.); float n=0.; ivec2 b=textureSize(tDiffuse,0)-1,p=ivec2(gl_FragCoord.xy); for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++){ vec3 k=texelFetch(tDiffuse,clamp(p+ivec2(i,j),ivec2(0),b),0).rgb; if(!bozuk(k)){ y+=k; n+=1.; } } c=n>0.?y/n:vec3(.02,.05,.28); } gl_FragColor=vec4(saglam(c,vec3(.02,.05,.28)),1.); }"},mo={uniforms:{tDiffuse:{value:null},t:{value:0},oran:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float t,oran; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec2 c=vUv-.5, e=c*vec2(min(oran,1.6)*.8,1.); float r2=dot(e,e); vec2 k=c*r2*.0035; vec3 q=vec3(texture2D(tDiffuse,vUv-k).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+k).b);
    float l=dot(q,vec3(.2126,.7152,.0722)); q=mix(vec3(l),q,1.1); q=mix(q,q*q*(3.-2.*q),.34); q+=vec3(-.004,.004,.022)*(1.-l)*(1.-l); q*=1.-.42*smoothstep(.12,.75,r2); q+=(h(vUv*917.+fract(t))-.5)*.016; gl_FragColor=vec4(q,1.); }`},Ne=()=>new Promise(l=>setTimeout(l));async function _s(l,{font:e,urun:t,ikili:o,foto:s,sakin:i=!1,ustBosluk:n=()=>78,bitince:c=()=>{},basladi:v=()=>{}}){let u=matchMedia("(pointer:coarse)").matches||innerWidth<760,f=new ya({canvas:l,antialias:!1,powerPreference:"high-performance"});f.toneMapping=Kt,f.toneMappingExposure=1.05,f.shadowMap.enabled=!0,f.shadowMap.type=ea;let d=new Xt,M=new Ct(34,1,.5,620);d.fog=new wa(1850568,.005),d.environment=ho(f),d.environmentIntensity=.42;let T=new I(new Jt(560,32,20),new V({side:1,depthWrite:!1,vertexShader:qa,fragmentShader:li+"varying vec3 v; void main(){ gl_FragColor=vec4(gokRenk(normalize(v)),1.); }"}));T.renderOrder=-1,T.frustumCulled=!1,d.add(T);let g=new ki("#f3f6ff",3.5);g.castShadow=!0,g.shadow.mapSize.setScalar(u?1024:2048),g.shadow.bias=-4e-4,g.shadow.normalBias=.06,g.shadow.radius=5,d.add(g,g.target);let C=new ki("#4d84ff",3.2);C.position.set(60,26,-90),d.add(C);let E=a=>(a.castShadow=a.receiveShadow=!0,a);await Ne();let P=(a,r,m,h,p,x,z)=>{let O=new dt(a,r,p,x);O.rotateX(-Math.PI/2),O.translate(m,0,h);let ue=O.attributes.position;for(let ee=0;ee<ue.count;ee++)ue.setY(ee,z(ue.getX(ee),ue.getZ(ee)));return O.computeVertexNormals(),O},A=P(430,405,0,-142.5,u?200:320,u?190:304,Fa);{let a=A.attributes.position;for(let r=0;r<a.count;r++)Math.hypot(a.getX(r)-he.x,a.getZ(r)-he.z)<36&&a.setY(r,-9)}await Ne();let D={value:Wa*.1},w={value:.7},y=P(82,82,he.x,he.z,u?90:140,u?90:140,Fa);d.add(E(new I(A,gt(new mt({roughness:.46}),{ozel:Ba}))));let N=E(new I(y,gt(new mt({roughness:.44,side:2}),{ozel:Ba,kes:D,sicak:w})));d.add(N),N.customDepthMaterial=Ia(D),y.computeBoundingBox();let R=y.boundingBox.max.y,b=4*Ht,_=b,U=0,S=0,k=y.clone(),W=new Float32Array(k.attributes.position.count);{let a=k.attributes.position;for(let r=0;r<a.count;r++)W[r]=a.getY(r),a.setY(r,0)}k.setAttribute("yk",new ht(W,1));let re=new I(k,new V({uniforms:{uKes:D,uUc:{value:te(0,0,0)}},vertexShader:"attribute float yk; varying float vk; varying vec3 vW; void main(){ vk=yk; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform float uKes; uniform vec3 uUc; varying float vk; varying vec3 vW; void main(){ if(vk<uKes) discard; vec2 g=abs(fract(vW.xz/1.6)-.5); float cizgi=max(smoothstep(.36,.44,max(g.x,g.y)),1.-smoothstep(1.2,2.6,vk-uKes)), y=exp(-distance(vW.xz,uUc.xz)*.32); vec3 c=mix(vec3(.012,.03,.2),vec3(.16,.34,.95),cizgi); gl_FragColor=vec4(c*(.5+y)+vec3(3.4,1.2,.3)*cizgi*y*y,1.); }"}));d.add(re),await Ne();let X=u,xe=0,Fe=!1,Oe=u?512:1024,H=new _t(new dt(520,520),{textureWidth:Oe,textureHeight:Oe,clipBias:.02,multisample:u?0:4,shader:{name:"su",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},t:{value:0},sis:{value:.005}},vertexShader:"uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vW; void main(){ vU=textureMatrix*vec4(position,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:Vi+li+`uniform sampler2D tDiffuse; uniform float t,sis; varying vec4 vU; varying vec3 vW;
      float hh(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
      float dalga(vec2 p){ return n2(p*.11+vec2(t*.05,t*.03))*1.2+n2(p*vec2(.24,.40)-vec2(t*.06,-t*.05))*.42+n2(p*vec2(.62,1.05)+vec2(-t*.10,t*.09))*.10; }
      void main(){ vec3 v=cameraPosition-vW; float d=length(v); v/=d; float e=.12+d*.004, b=dalga(vW.xz); vec2 g=vec2(dalga(vW.xz+vec2(e,0.))-b,dalga(vW.xz+vec2(0.,e))-b)/e; float az=1./(1.+d*.012); vec3 n=normalize(vec3(-g.x*.17*az,1.,-g.y*.17*az));
        vec2 u=vU.xy/vU.w+n.xz*vec2(.030,.085); vec3 y=vec3(0.); float tp=0.; for(int i=-4;i<=4;i++){ float k=exp(-float(i*i)*.11); y+=saglam(texture2D(tDiffuse,clamp(u+vec2(0.,float(i)*.0030),.001,.999)).rgb,vec3(.01,.03,.16))*k; tp+=k; } y/=tp; y=mix(vec3(dot(y,vec3(.2126,.7152,.0722)))*vec3(.45,.62,1.25),y,.72)*.82;
        float fr=mix(.16,1.,pow(1.-clamp(dot(v,n),0.,1.),3.2)); vec3 c=mix(vec3(.004,.010,.062),y,fr); vec3 L=normalize(vec3(-.55,.62,.5)); c+=vec3(.6,.75,1.)*pow(max(dot(reflect(-L,n),v),0.),240.)*1.6;
        float s=1.-exp(-pow(d*sis,1.7)); gl_FragColor=vec4(saglam(mix(c,gokRenk(normalize(-v))*.92,s),vec3(.01,.03,.16)),1.); }`}});H.rotation.x=-Math.PI/2,H.position.set(0,0,-100);let Re=H.onBeforeRender;H.onBeforeRender=(a,r,m)=>{if(r.overrideMaterial||X&&xe%2&&Fe)return;Fe=!0;let h=m.projectionMatrix.elements;h[8]*=-1,Re.call(H,a,r,m),h[8]*=-1},d.add(H),await Ne();let ne={value:0},Me={value:1},Qe={value:.18},Ce=Va(e,"BASALIM",.5,!1),Ie=Va(e,"F\u0130KR\u0130N\u0130",.5+Ce.H+.16,!0),et=Ie.ust,fe={roughness:.42,clearcoat:u?0:.25,clearcoatRoughness:.4,side:2},Te=gt(new $e({color:"#f3f6ff",...fe}),{kat:.15,guc:.5,ic:.84,kes:ne,sicak:Me}),Se=gt(new $e({color:"#1530ff",...fe}),{kat:.15,guc:.45,kes:ne,sicak:Qe}),$=new Zt;$.add(E(new I(pt([Ce.harf,Ie.harf]),Te)),E(new I(pt([Ce.govde,Ie.govde]),Se))),d.add($),$.children.forEach(a=>{a.customDepthMaterial=Ia(ne)});let Ft=new $e({color:"#070c26",roughness:.5,metalness:.25,clearcoat:u?0:.5,clearcoatRoughness:.35}),Ee=(a,r,m,h)=>{let p=new Ra,x=1.6,z=m/2,O=h/2;p.moveTo(-z+x,-O),p.lineTo(z-x,-O),p.quadraticCurveTo(z,-O,z,-O+x),p.lineTo(z,O-x),p.quadraticCurveTo(z,O,z-x,O),p.lineTo(-z+x,O),p.quadraticCurveTo(-z,O,-z,O-x),p.lineTo(-z,-O+x),p.quadraticCurveTo(-z,-O,-z+x,-O);let ue=new zi(p,{depth:.5,bevelEnabled:!0,bevelSize:.12,bevelThickness:.12,bevelSegments:2,curveSegments:8});ue.rotateX(-Math.PI/2);let ee=E(new I(ue,Ft));ee.position.set(a,-.12,r),d.add(ee)};Ee(0,-3,31,17),await Ne();let Be={};for(let a of t){let r=new Rt,m=(p,x,z)=>new p(o,a.y[x],z),h=(p,x)=>new ht(p,3,x);r.setAttribute("position",h(m(Int16Array,0,a.n*3),!0)),r.setAttribute("normal",h(m(Int8Array,1,a.n*3),!0)),r.setAttribute("color",h(Float32Array.from(m(Uint8Array,2,a.n*3),p=>(p/255)**2))),r.setAttribute("prm",h(m(Uint8Array,3,a.n*3),!0)),r.setIndex(new ht(m(a.n>65535?Uint32Array:Uint16Array,4,a.t),1)),Be[a.ad]={g:r,s:a.s}}let tt=gt(new $e({vertexColors:!0,roughness:1,metalness:1,clearcoat:u?0:.15,clearcoatRoughness:.4,defines:{STANDARD:"",PHYSICAL:"",PRM:""}}),{kat:.13,guc:.42}),Ve=(a,r,m,h,p)=>{let x=E(new I(Be[a].g,tt));x.scale.setScalar(Be[a].s*h),x.position.set(r,.5,m),x.rotation.y=p,d.add(x)},F=te(-80,0,-4);Ve("taki",F.x-25,F.z-5,.066,.3),Ve("kalemlik",F.x-1.5,F.z+6,.08,.1),Ve("bebek",F.x+13,F.z-10,.074,.04),Ve("organizer",F.x+27,F.z+1,.072,-.2),Ee(F.x-25,F.z-5,23,11),Ee(F.x-1.5,F.z+6,19,11),Ee(F.x+13,F.z-10,23,8),Ee(F.x+27,F.z+1,18,12);let it=[],at=.5+Ce.H+.45;{let a=t.filter(r=>/^kalem\d/.test(r.ad));a.forEach((r,m)=>{let h=E(new I(Be[r.ad].g,tt)),p=r.ad==="kalem11"?m-1:m;h.scale.setScalar(r.s*ni/240),h.position.set(0,at,-4.4),h.visible=!1,$.add(h),it.push({m:h,t:3.5+p*7%a.length/a.length*.8})})}await Ne();let J=te(-15,0,-92),ot=[{h:te(0,12.5,-1.5),W:27.5,H:26.5,yaw:-9,pit:3.2,dW:25.5,dH:27},{h:te(F.x+2,9.6,F.z-2),W:66,H:26,yaw:9,pit:7,dW:20,dH:24,dh:te(F.x-1.5,7.6,F.z+4)},{h:te(J.x,7.6,J.z),W:25,H:21,yaw:24,pit:9,dW:21,dH:20},{h:te(he.x,29,he.z),W:78,H:72,yaw:-17,pit:4,dW:52,dH:76}],Mt=[.5,.385,.93,.5],st=[.675,.545,.6,.81],De=Math.PI/180,rt=(a,r,m,h,p)=>{let x=Math.tan(r*De/2);return Math.max((p?a.dH:a.H)/(2*x*h[3]),(p?a.dW:a.W)/(2*x*m*h[2]))},nt=(a,r,m=te(0,0,0))=>m.set(Math.sin(a)*Math.cos(r),Math.sin(r),Math.cos(a)*Math.cos(r)),Tt=[[34,2,st,!1],[46,.47,Mt,!0]].flatMap(([a,r,m,h])=>ot.map(p=>{let x=new Ct(a,r,.5,600),z=h&&p.dh||p.h;return x.setViewOffset(r,1,(.5-m[0])*r,.5-m[1],r,1),x.position.copy(nt(p.yaw*De,p.pit*De).multiplyScalar(rt(p,a,r,m,h)).add(z)),x.lookAt(z),x.updateMatrixWorld(),{c:x,dk:h}})),St=(a,r)=>Tt.some(({c:m,dk:h})=>{let p=te(a,2,r).project(m);return p.z<1&&p.y>-1.25&&p.y<(h?-.18:.02)&&Math.abs(p.x)<1.05&&(h||p.x<-.12||p.y<-.72)});await Ne();let Ke=s.map(za),le=new Zt,Le=gt(new $e({color:"#f3f6ff",roughness:.45,clearcoat:u?0:.2}),{kat:.13,guc:.4}),Ge=new j(1.95,1.55,1.16);{let a=Hi({foto:s});le.add(E(new I(a.parca[0].geo,Le))),a.sus.children.filter(r=>r.isPointLight).forEach(r=>a.sus.remove(r)),a.sus.children.forEach(r=>{r.material.color=Ge}),le.add(a.sus),le.scale.setScalar(.125),le.position.set(J.x,.5,J.z),d.add(le),Ee(J.x,J.z,25,25)}let Ot=new Ni("#ffb566",190,60,1.8);Ot.position.set(J.x+6,8,J.z+16),d.add(Ot);let It=u?7:13,ui=Hi({foto:[]}).parca[0].geo,hi=pt([0,1,2,3].map(a=>{let r=new dt(100,97.4);return r.translate(0,59.5,55.4),r.rotateY(a*Math.PI/2),r})),Bt=[],de=[],Ze=(a,r)=>!St(a,r)&&ja(a,r)<82&&Math.hypot(a-he.x,r-he.z)>44&&Math.hypot(a-J.x,r-J.z)>21&&!(a>-27&&a<21&&r>-22)&&!(Math.abs(a-F.x-2)<34&&r>-32)&&de.every(([m,h])=>Math.hypot(m-a,h-r)>9);for(let a=0;de.length<It*5&&a<9e3;a++){let r=ge(-82,84,He(a,3.7)),m=ge(-150,-8,He(a,9.1));Ze(r,m)&&de.push([r,m])}let me=new Ai(ui,Le,de.length),_e=Ke.map(a=>{let r=new Ai(hi,new ut({map:a,color:Ge}),It);return r.frustumCulled=!1,r.count=0,r});me.castShadow=!u,me.frustumCulled=!1,de.forEach(([a,r],m)=>{let h=_e[m%5];Bt.push({x:a,z:r,olc:.021+.013*He(a,r),don:He(r,a)*6.3,f:He(a,r+2)*6.3,m:h,j:h.count++})}),d.add(me,..._e);let ce=new va,Li=a=>{Bt.forEach((r,m)=>{ce.position.set(r.x,-.25+Math.sin(a*.8+r.f)*.16,r.z),ce.rotation.set(Math.sin(a*.6+r.f)*.03,r.don+a*.04,Math.cos(a*.7+r.f)*.03),ce.scale.setScalar(r.olc),ce.updateMatrix(),me.setMatrixAt(m,ce.matrix),r.m.setMatrixAt(r.j,ce.matrix)}),me.instanceMatrix.needsUpdate=!0,_e.forEach(r=>r.instanceMatrix.needsUpdate=!0)};Li(0),await Ne();let pe=uo();d.add(pe.g);let Gi=(a,r,m,h,p)=>{let x=new Rt;x.setAttribute("position",new ht(r,3)),x.setAttribute("r",new ht(new Float32Array(a*3).map(Math.random),3));let z=new ba(x,new V({transparent:!0,depthWrite:!1,blending:Qt,uniforms:{t:Oa,...m},vertexShader:"attribute vec3 r; uniform float t; varying float a; "+h,fragmentShader:"varying float a; "+p}));return z.frustumCulled=!1,d.add(z),z},Wi=u?500:1300,ji=90,fi={value:1},di={value:1},mi={value:1},Ya=Gi(Wi,Float32Array.from({length:Wi*3},(a,r)=>r%3===1?Math.random()*46:r%3?ge(-170,40,Math.random()):ge(-75,85,Math.random())),{b:fi},"uniform float b; void main(){ vec3 p=position; p.y=mod(p.y+t*(.25+r.x*.5),46.); p.x+=sin(t*.3+r.y*6.3)*1.6; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; float d=-m.z; gl_PointSize=min(b*(.05+r.z*.09)/d,b*.012); a=(.35+.65*r.y)*smoothstep(3.,12.,d)*exp(-d*.012)*(.6+.4*sin(t*1.3+r.x*30.)); }","void main(){ gl_FragColor=vec4(vec3(.55,.75,1.3)*a*smoothstep(.5,.05,length(gl_PointCoord-.5))*.55,1.); }"),qi=Gi(ji,new Float32Array(ji*3),{b:fi,o:di,g:mi},"uniform float b,o; void main(){ float f=fract(t*(.7+r.x)+r.y*7.), an=r.z*6.283; vec3 p=vec3(cos(an),0.,sin(an))*f*(1.+r.x*2.6)*o; p.y=(f*(1.6+r.y*2.)-f*f*4.6)*o; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=max(1.5,b*.07*o*(1.-f)/-m.z); a=1.-f; }","uniform float g; void main(){ gl_FragColor=vec4(vec3(5.,1.9,.5)*a*g*smoothstep(.5,.1,length(gl_PointCoord-.5)),1.); }");await Ne();let ie=new ti(f,new se(4,4,{type:oe,samples:u?2:4}));ie.addPass(new ii(d,M));let ye=u?null:new kt(d,M,4,4);if(ye){ye.updateGtaoMaterial({radius:1.5,distanceExponent:1.4,thickness:2,scale:1.25,samples:12,distanceFallOff:1}),ye.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:7,radiusExponent:1.4,rings:2,samples:16}),ye.blendIntensity=.85;let a=ye.render.bind(ye);ye.render=(...r)=>{let m=[N,re,T,Ya,qi,pe.g].map(h=>[h,h.visible]);m.forEach(([h])=>{h.visible=!1}),a(...r),m.forEach(([h,p])=>{h.visible=p})},ie.addPass(ye)}ie.addPass(new Je(fo));let Vt=new vt(new L(256,256),.42,.62,1),Qa=Vt.setSize.bind(Vt);Vt.setSize=(a,r)=>Qa(X?a/2:a,X?r/2:r),ie.addPass(Vt),ie.addPass(new si);let Lt=new Je(mo);ie.addPass(Lt);let Gt=!1,we=1,ae=1,We=!1,Wt=st,Ue=Math.min(devicePixelRatio||1,u?1.6:2,Math.max(.75,Math.sqrt(44e5/Math.max(1,l.clientWidth*l.clientHeight)))),jt=[],Yi=0,lt=!0,q=0,qt=0,Qi=0,Ki=0,pi=0,vi=0,Zi=null,gi=!1,xi=0,Mi=0,Ti=0,Xe=0,G=i?20:0,Yt=3.5,Et=te(0,0,0),Ae=te(0,0,0),Ka=()=>M.setViewOffset(we,ae,(.5-Wt[0])*we,(.5-Wt[1])*ae,we,ae),Si=()=>{we=l.clientWidth||1,ae=l.clientHeight||1,We=we/ae<1.12,M.fov=We?46:34,M.aspect=we/ae;{let a=We?(n()+6)/ae:Math.max((n()+18)/ae,.125),r=We?.635:.955;Wt=[We?.5:.675,(a+r)/2,We?.93:.6,r-a]}Ka(),f.setPixelRatio(Ue),f.setSize(we,ae,!1),ie.setPixelRatio(Ue),ie.setSize(we,ae),fi.value=ae*Ue,Lt.uniforms.oran.value=we/ae,jt=ot.map(a=>({h:We&&a.dh||a.h,u:rt(a,M.fov,M.aspect,Wt,We),yaw:a.yaw*De,pit:a.pit*De})),d.fog.density=H.material.uniforms.sis.value=.005*Math.min(1,52/jt[0].u),lt||yt(0)};function yt(a){xe++,f.shadowMap.autoUpdate=!1,f.shadowMap.needsUpdate=!X||xe%2===1||lt,G+=a,Oa.value=H.material.uniforms.t.value=Lt.uniforms.t.value=G;let r=(Y,be,qe)=>Y+(be-Y)*(1-Math.exp(-a*qe));i||(q=r(q,qt,7),pi=r(pi,Qi,3.2),vi=r(vi,Ki,3.2));let m=ke(G/Yt,0,1),h=m<1,p=(et+.1)*m**.86;ne.value=h?p:1e4,Me.value=h?1:0,Qe.value=h?.18:0;for(let Y of it){let be=ke((G-Y.t)/.62,0,1);Y.m.visible=be>0,Y.m.position.y=at+(1-ri(be))*17}!gi&&!Gt&&G>4.9&&(gi=!0,c());{let Y=q>2.72?R:ge(b,R*.5,La(q,2.08,2.72)),be=R/3.4*a;_=i?Y:_+ke(Y-_,-be*1.6,be);let qe=_>R-.05;S=i?+qe:r(S,+qe,1.8),U+=a*(Math.abs(Y-_)>.05?6.5:1.3),D.value=qe?R+1:Math.floor(_/Ht)*Ht,w.value=.7*(1-S)}if(q<1.35&&G<Yt+1.5){let Y=Math.sin(G*9.5)*11.6;pe.g.scale.setScalar(1),pe.g.position.set(Y*(h?1:1-ri((G-Yt)*3)*.6),p+.04+ri((G-Yt)/1.4)*34,.1),pe.isik.intensity=h?62+Math.sin(G*40)*9:0,di.value=1,mi.value=h?1:0}else{pe.g.scale.setScalar(2.1);let Y=U,be=Math.min(D.value,R),qe=Math.max(.6,25*(1-Math.min(1,be/R)**.72))*(1-S);pe.g.position.set(he.x+Math.cos(Y)*qe,be+.1+S*5,he.z+Math.sin(Y)*qe),pe.isik.intensity=58*(1-S*.8),pe.ray.forEach(to=>{to.visible=q>2.12}),di.value=2.4,mi.value=1-S}qi.position.copy(pe.g.position),re.position.y=D.value,re.material.uniforms.uUc.value.copy(pe.g.position),le.rotation.y=.5+Math.sin(G*.16)*.35+(q-2)*.9,Li(G);let x=Math.min(2,Math.floor(q)),z=ro(q-x),O=jt[x],ue=jt[x+1],ee=q<1?1-ri(G/4.6):0;Ae.lerpVectors(O.h,ue.h,z);let Ja=ge(O.yaw,ue.yaw,z)+pi*.085+(i?0:Math.sin(G*.13)*.012)+ee*.55,eo=ke(ge(O.pit,ue.pit,z)+Math.sin(z*Math.PI)*.05-vi*.035+ee*.1,.02,1);nt(Ja,eo,Et).multiplyScalar(ge(O.u,ue.u,z)*(1-ee*.42)).add(Ae),Et.y=Math.max(1.6,Et.y-ee*5),M.position.copy(Et),M.lookAt(Ae.x,Ae.y-ee*4.5,Ae.z),T.position.copy(Et);let Pi=x===2&&z>.4?62:34,je=g.shadow.camera;je.right!==Pi&&(je.left=je.bottom=-Pi,je.right=je.top=Pi,je.near=10,je.far=260,je.updateProjectionMatrix()),g.target.position.set(Ae.x,6,Ae.z),g.position.set(Ae.x-62,74,Ae.z+58),ye&&(ye.enabled=!h&&Xe<2&&q<2.6),ie.render(a),lt&&!Gt&&(lt=!1,v())}let po=Ue,Xi=u?.85:.62,Ei=()=>{Xe++,X=!0,Xe===1&&(Ue=Math.max(Xi,Ue*.86)),Xe===2&&(g.shadow.mapSize.x>1024&&(g.shadow.mapSize.setScalar(1024),g.shadow.map?.dispose(),g.shadow.map=null),H.getRenderTarget().setSize(512,512)),Xe>2&&(Ue=Math.max(Xi,Ue*.8)),Si()},Za=0,$i=1,wt=[],yi=99;function Xa(a){let r=(a-xi)/1e3;if(xi=a,r>.002&&r<.1&&(wt.push(r),wt.length===40&&(wt.sort((h,p)=>h-p),yi=Math.min(yi,wt[8]),wt=[],$i=Math.max(1,Math.floor(1/yi/58)))),wi+=r,++Za%$i)return;let m=wi;if(wi=0,yt(ke(m,.001,.05)),m<.25&&G>.6&&(Mi+=m,++Ti===24)){let h=Mi/Ti;Mi=Ti=0,Yi=1/h,h>1/46?(++bi>1||h>1/30)&&(bi=0,Xe<6&&Ei()):bi=0}}let wi=0,bi=0;Si();{let a=new Xt,r=new dt(1,1),m=async(h,p)=>{f.setRenderTarget(h);let x=f.compileAsync(p,M);f.setRenderTarget(null),await x};a.fog=d.fog;for(let h of ie.passes)for(let p of Object.values(h).flat())p?.isMaterial&&h!==ie.passes.at(-1)&&a.add(new I(r,p));await m(ie.readBuffer,d),await m(ie.readBuffer,a),await m(null,new I(r,Lt.material))}if(!i){let a=f.getContext(),r=new Uint8Array(4),m=()=>{let h=performance.now();for(let p=0;p<3;p++)yt(0);return a.bindFramebuffer(a.FRAMEBUFFER,null),a.readPixels(0,0,1,1,a.RGBA,a.UNSIGNED_BYTE,r),(performance.now()-h)/3};Gt=!0,G=5,m();for(let h=0,p=m();p>13&&h<5;h++,p=m())Ei(),p>40&&Ei(),await new Promise(x=>setTimeout(x));G=0,xe=0,_=b,Gt=!1,lt=!0}new ResizeObserver(()=>{(l.clientWidth!==we||l.clientHeight!==ae)&&Si()}).observe(l);let Ji=a=>{if(i){a&&lt&&yt(0);return}Zi!==a&&(Zi=a,xi=performance.now(),f.setAnimationLoop(a?Xa:null))};Ji(!0);let $a=()=>{let a=new pa().setFromObject($),r=te(0,0,0),m=[9,9,-9,-9];for(let h=0;h<8;h++){r.set(h&1?a.max.x:a.min.x,h&2?a.max.y:a.min.y,h&4?a.max.z:a.min.z).project(M);let p=(r.x+1)/2,x=(1-r.y)/2;m[0]=Math.min(m[0],p),m[1]=Math.min(m[1],x),m[2]=Math.max(m[2],p),m[3]=Math.max(m[3],x)}return m.map(h=>+h.toFixed(3))};return{ac:Ji,imlec:(a,r)=>{Qi=a,Ki=r},git:a=>{let r=ke(a,0,3);i?r!==q&&(qt=q=r,yt(0)):qt=r},sicra:a=>{qt=q=ke(a,0,3)},durum:()=>({kademe:Xe,olcu:+Ue.toFixed(2),fps:Math.round(Yi),ilerleme:+q.toFixed(2),t:+G.toFixed(1),bitti:gi,sinir:$a()})}}export{_s as dunyaKur};
