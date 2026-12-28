import{a as Wa,b as Wi}from"./giris-chunk-6W2DVHHK.js";import{$ as Na,A as wa,Aa as La,B as j,C as ba,Ca as Ga,D as Ii,Da as Tt,E as le,F as B,G as Pa,H as He,I as Ra,J as Q,K as pt,L as vt,M as Oi,N as zt,O as I,P as gt,Q as X,R as V,S as Nt,T as Ca,U as xt,V as Da,W as _a,X as Ua,Y as Aa,Z as za,_ as ii,a as fa,aa as ka,ba as ai,ca as oi,d as Te,da as Bi,e as ei,ea as Ha,f as ha,g as Ut,h as At,i as ki,j as Hi,ja as Fa,k as da,l as ma,la as kt,m as pa,ma as Ia,n as ti,o as va,oa as Vi,p as ga,pa as Oa,q as mt,qa as si,r as Fi,s as xa,t as ne,u as Ma,ua as Ba,v as Ta,va as Mt,w as Sa,wa as it,x as Ea,xa as Va,ya as Li,z as ya,za as Gi}from"./giris-chunk-OZWR33U6.js";import"./giris-chunk-JV5I6Y74.js";var Ht=class l extends I{constructor(e,t={}){super(e),this.isReflector=!0,this.type="Reflector",this.camera=new Nt;let o=this,r=t.color!==void 0?new Q(t.color):new Q(8355711),i=t.textureWidth||512,n=t.textureHeight||512,u=t.clipBias||0,g=t.shader||l.ReflectorShader,f=t.multisample!==void 0?t.multisample:4,v=new Ca,m=new B,T=new B,p=new B,M=new He,C=new B(0,0,-1),S=new Ii,D=new B,w=new B,z=new Ii,b=new He,E=this.camera,k=new le(i,n,{samples:f,type:ne}),A=new V({name:g.name!==void 0?g.name:"unspecified",uniforms:X.clone(g.uniforms),fragmentShader:g.fragmentShader,vertexShader:g.vertexShader});A.uniforms.tDiffuse.value=k.texture,A.uniforms.color.value=r,A.uniforms.textureMatrix.value=b,this.material=A,this.onBeforeRender=function(P,U,_){if(T.setFromMatrixPosition(o.matrixWorld),p.setFromMatrixPosition(_.matrixWorld),M.extractRotation(o.matrixWorld),m.set(0,0,1),m.applyMatrix4(M),D.subVectors(T,p),D.dot(m)>0)return;D.reflect(m).negate(),D.add(T),M.extractRotation(_.matrixWorld),C.set(0,0,-1),C.applyMatrix4(M),C.add(p),w.subVectors(T,C),w.reflect(m).negate(),w.add(T),E.position.copy(D),E.up.set(0,1,0),E.up.applyMatrix4(M),E.up.reflect(m),E.lookAt(w),E.far=_.far,E.updateMatrixWorld(),E.projectionMatrix.copy(_.projectionMatrix),b.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),b.multiply(E.projectionMatrix),b.multiply(E.matrixWorldInverse),b.multiply(o.matrixWorld),v.setFromNormalAndCoplanarPoint(m,T),v.applyMatrix4(E.matrixWorldInverse),S.set(v.normal.x,v.normal.y,v.normal.z,v.constant);let y=E.projectionMatrix;z.x=(Math.sign(S.x)+y.elements[8])/y.elements[0],z.y=(Math.sign(S.y)+y.elements[9])/y.elements[5],z.z=-1,z.w=(1+y.elements[10])/y.elements[14],S.multiplyScalar(2/S.dot(z)),y.elements[2]=S.x,y.elements[6]=S.y,y.elements[10]=S.z+1-u,y.elements[14]=S.w,o.visible=!1;let H=P.getRenderTarget(),O=P.xr.enabled,ce=P.shadowMap.autoUpdate;P.xr.enabled=!1,P.shadowMap.autoUpdate=!1,P.setRenderTarget(k),P.state.buffers.depth.setMask(!0),P.autoClear===!1&&P.clear(),P.render(U,E),P.xr.enabled=O,P.shadowMap.autoUpdate=ce,P.setRenderTarget(H);let me=_.viewport;me!==void 0&&P.state.viewport(me),o.visible=!0},this.getRenderTarget=function(){return k},this.dispose=function(){k.dispose(),o.material.dispose()}}};Ht.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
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

		}`};var je={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var ee=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},fo=new _a(-1,1,1,-1,0,1),ji=class extends zt{constructor(){super(),this.setAttribute("position",new Oi([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Oi([0,2,0,0,2,0],2))}},ho=new ji,De=class{constructor(e){this._mesh=new I(ho,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,fo)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var at=class extends ee{constructor(e,t){super(),this.textureID=t!==void 0?t:"tDiffuse",e instanceof V?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=X.clone(e.uniforms),this.material=new V({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new De(this.material)}render(e,t,o){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=o.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var Ft=class extends ee{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,o){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let n,u;this.inverse?(n=0,u=1):(n=1,u=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,n,4294967295),i.buffers.stencil.setClear(u),i.buffers.stencil.setLocked(!0),e.setRenderTarget(o),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},ri=class extends ee{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var ni=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let o=e.getSize(new j);this._width=o.width,this._height=o.height,t=new le(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ne}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new at(je),this.copyPass.material.blending=Te,this.clock=new La}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());let t=this.renderer.getRenderTarget(),o=!1;for(let r=0,i=this.passes.length;r<i;r++){let n=this.passes[r];if(n.enabled!==!1){if(n.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(r),n.render(this.renderer,this.writeBuffer,this.readBuffer,e,o),n.needsSwap){if(o){let u=this.renderer.getContext(),g=this.renderer.state.buffers.stencil;g.setFunc(u.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),g.setFunc(u.EQUAL,1,4294967295)}this.swapBuffers()}Ft!==void 0&&(n instanceof Ft?o=!0:n instanceof ri&&(o=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new j);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let o=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(o,r),this.renderTarget2.setSize(o,r);for(let i=0;i<this.passes.length;i++)this.passes[i].setSize(o,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var li=class extends ee{constructor(e,t,o=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=o,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Q}render(e,t,o){let r=e.autoClear;e.autoClear=!1;let i,n;this.overrideMaterial!==null&&(n=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:o),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=n),e.autoClear=r}};var It={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new j},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new He},cameraProjectionMatrixInverse:{value:new He},cameraWorldMatrix:{value:new He},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new B(-1,-1,-1)},sceneBoxMax:{value:new B(1,1,1)}},vertexShader:`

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
		}`},Ot={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},ci={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function ja(l=5){let e=Math.floor(l)%2===0?Math.floor(l)+1:Math.floor(l),t=mo(e),o=t.length,r=new Uint8Array(o*4);for(let n=0;n<o;++n){let u=t[n],g=2*Math.PI*u/o,f=new B(Math.cos(g),Math.sin(g),0).normalize();r[n*4]=(f.x*.5+.5)*255,r[n*4+1]=(f.y*.5+.5)*255,r[n*4+2]=127,r[n*4+3]=255}let i=new oi(r,e,e);return i.wrapS=mt,i.wrapT=mt,i.needsUpdate=!0,i}function mo(l){let e=Math.floor(l)%2===0?Math.floor(l)+1:Math.floor(l),t=e*e,o=Array(t).fill(0),r=Math.floor(e/2),i=e-1;for(let n=1;n<=t;){if(r===-1&&i===e?(i=e-2,r=0):(i===e&&(i=0),r<0&&(r=e-1)),o[r*e+i]!==0){i-=2,r++;continue}else o[r*e+i]=n++;i++,r--}return o}var Bt={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:qi(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new j},cameraProjectionMatrixInverse:{value:new He},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function qi(l,e,t){let o=po(l,e,t),r="vec3[SAMPLES](";for(let i=0;i<l;i++){let n=o[i];r+=`vec3(${n.x}, ${n.y}, ${n.z})${i<l-1?",":")"}`}return r}function po(l,e,t){let o=[];for(let r=0;r<l;r++){let i=2*Math.PI*e*r/l,n=Math.pow(r/(l-1),t);o.push(new B(Math.cos(i),Math.sin(i),n))}return o}var ui=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}dot(e,t,o){return e[0]*t+e[1]*o}dot3(e,t,o,r){return e[0]*t+e[1]*o+e[2]*r}dot4(e,t,o,r,i){return e[0]*t+e[1]*o+e[2]*r+e[3]*i}noise(e,t){let o,r,i,n=.5*(Math.sqrt(3)-1),u=(e+t)*n,g=Math.floor(e+u),f=Math.floor(t+u),v=(3-Math.sqrt(3))/6,m=(g+f)*v,T=g-m,p=f-m,M=e-T,C=t-p,S,D;M>C?(S=1,D=0):(S=0,D=1);let w=M-S+v,z=C-D+v,b=M-1+2*v,E=C-1+2*v,k=g&255,A=f&255,P=this.perm[k+this.perm[A]]%12,U=this.perm[k+S+this.perm[A+D]]%12,_=this.perm[k+1+this.perm[A+1]]%12,y=.5-M*M-C*C;y<0?o=0:(y*=y,o=y*y*this.dot(this.grad3[P],M,C));let H=.5-w*w-z*z;H<0?r=0:(H*=H,r=H*H*this.dot(this.grad3[U],w,z));let O=.5-b*b-E*E;return O<0?i=0:(O*=O,i=O*O*this.dot(this.grad3[_],b,E)),70*(o+r+i)}noise3d(e,t,o){let r,i,n,u,f=(e+t+o)*.3333333333333333,v=Math.floor(e+f),m=Math.floor(t+f),T=Math.floor(o+f),p=1/6,M=(v+m+T)*p,C=v-M,S=m-M,D=T-M,w=e-C,z=t-S,b=o-D,E,k,A,P,U,_;w>=z?z>=b?(E=1,k=0,A=0,P=1,U=1,_=0):w>=b?(E=1,k=0,A=0,P=1,U=0,_=1):(E=0,k=0,A=1,P=1,U=0,_=1):z<b?(E=0,k=0,A=1,P=0,U=1,_=1):w<b?(E=0,k=1,A=0,P=0,U=1,_=1):(E=0,k=1,A=0,P=1,U=1,_=0);let y=w-E+p,H=z-k+p,O=b-A+p,ce=w-P+2*p,me=z-U+2*p,Ee=b-_+2*p,pe=w-1+3*p,ye=z-1+3*p,L=b-1+3*p,we=v&255,q=m&255,_e=T&255,Ue=this.perm[we+this.perm[q+this.perm[_e]]]%12,qe=this.perm[we+E+this.perm[q+k+this.perm[_e+A]]]%12,Ye=this.perm[we+P+this.perm[q+U+this.perm[_e+_]]]%12,Ae=this.perm[we+1+this.perm[q+1+this.perm[_e+1]]]%12,ue=.6-w*w-z*z-b*b;ue<0?r=0:(ue*=ue,r=ue*ue*this.dot3(this.grad3[Ue],w,z,b));let be=.6-y*y-H*H-O*O;be<0?i=0:(be*=be,i=be*be*this.dot3(this.grad3[qe],y,H,O));let ve=.6-ce*ce-me*me-Ee*Ee;ve<0?n=0:(ve*=ve,n=ve*ve*this.dot3(this.grad3[Ye],ce,me,Ee));let Pe=.6-pe*pe-ye*ye-L*L;return Pe<0?u=0:(Pe*=Pe,u=Pe*Pe*this.dot3(this.grad3[Ae],pe,ye,L)),32*(r+i+n+u)}noise4d(e,t,o,r){let i=this.grad4,n=this.simplex,u=this.perm,g=(Math.sqrt(5)-1)/4,f=(5-Math.sqrt(5))/20,v,m,T,p,M,C=(e+t+o+r)*g,S=Math.floor(e+C),D=Math.floor(t+C),w=Math.floor(o+C),z=Math.floor(r+C),b=(S+D+w+z)*f,E=S-b,k=D-b,A=w-b,P=z-b,U=e-E,_=t-k,y=o-A,H=r-P,O=U>_?32:0,ce=U>y?16:0,me=_>y?8:0,Ee=U>H?4:0,pe=_>H?2:0,ye=y>H?1:0,L=O+ce+me+Ee+pe+ye,we=n[L][0]>=3?1:0,q=n[L][1]>=3?1:0,_e=n[L][2]>=3?1:0,Ue=n[L][3]>=3?1:0,qe=n[L][0]>=2?1:0,Ye=n[L][1]>=2?1:0,Ae=n[L][2]>=2?1:0,ue=n[L][3]>=2?1:0,be=n[L][0]>=1?1:0,ve=n[L][1]>=1?1:0,Pe=n[L][2]>=1?1:0,Gt=n[L][3]>=1?1:0,ze=U-we+f,wt=_-q+f,Re=y-_e+f,Be=H-Ue+f,ot=U-qe+2*f,Ve=_-Ye+2*f,F=y-Ae+2*f,st=H-ue+2*f,rt=U-be+3*f,te=_-ve+3*f,Qe=y-Pe+3*f,bt=H-Gt+3*f,nt=U-1+4*f,fe=_-1+4*f,Ke=y-1+4*f,lt=H-1+4*f,Ze=S&255,Xe=D&255,$e=w&255,he=z&255,Wt=u[Ze+u[Xe+u[$e+u[he]]]]%32,jt=u[Ze+we+u[Xe+q+u[$e+_e+u[he+Ue]]]]%32,qt=u[Ze+qe+u[Xe+Ye+u[$e+Ae+u[he+ue]]]]%32,Yt=u[Ze+be+u[Xe+ve+u[$e+Pe+u[he+Gt]]]]%32,vi=u[Ze+1+u[Xe+1+u[$e+1+u[he+1]]]]%32,Je=.6-U*U-_*_-y*y-H*H;Je<0?v=0:(Je*=Je,v=Je*Je*this.dot4(i[Wt],U,_,y,H));let Le=.6-ze*ze-wt*wt-Re*Re-Be*Be;Le<0?m=0:(Le*=Le,m=Le*Le*this.dot4(i[jt],ze,wt,Re,Be));let ge=.6-ot*ot-Ve*Ve-F*F-st*st;ge<0?T=0:(ge*=ge,T=ge*ge*this.dot4(i[qt],ot,Ve,F,st));let et=.6-rt*rt-te*te-Qe*Qe-bt*bt;et<0?p=0:(et*=et,p=et*et*this.dot4(i[Yt],rt,te,Qe,bt));let xe=.6-nt*nt-fe*fe-Ke*Ke-lt*lt;return xe<0?M=0:(xe*=xe,M=xe*xe*this.dot4(i[vi],nt,fe,Ke,lt)),27*(v+m+T+p+M)}};var Vt=class l extends ee{constructor(e,t,o,r,i,n,u){super(),this.width=o!==void 0?o:512,this.height=r!==void 0?r:512,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=new Map,this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=ja(),this.pdNoiseTexture=this.generateNoise(),this.gtaoRenderTarget=new le(this.width,this.height,{type:ne}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new V({defines:Object.assign({},It.defines),uniforms:X.clone(It.uniforms),vertexShader:It.vertexShader,fragmentShader:It.fragmentShader,blending:Te,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new Va,this.normalMaterial.blending=Te,this.pdMaterial=new V({defines:Object.assign({},Bt.defines),uniforms:X.clone(Bt.uniforms),vertexShader:Bt.vertexShader,fragmentShader:Bt.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new V({defines:Object.assign({},Ot.defines),uniforms:X.clone(Ot.uniforms),vertexShader:Ot.vertexShader,fragmentShader:Ot.fragmentShader,blending:Te}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new V({uniforms:X.clone(je.uniforms),vertexShader:je.vertexShader,fragmentShader:je.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:Hi,blendDst:At,blendEquation:Ut,blendSrcAlpha:ki,blendDstAlpha:At,blendEquationAlpha:Ut}),this.blendMaterial=new V({uniforms:X.clone(ci.uniforms),vertexShader:ci.vertexShader,fragmentShader:ci.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:ha,blendSrc:Hi,blendDst:At,blendEquation:Ut,blendSrcAlpha:ki,blendDstAlpha:At,blendEquationAlpha:Ut}),this.fsQuad=new De(null),this.originalClearColor=new Q,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),n!==void 0&&this.updateGtaoMaterial(n),u!==void 0&&this.updatePdMaterial(u)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this.fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e!==void 0?(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1):(this.depthTexture=new Aa,this.depthTexture.format=Sa,this.depthTexture.type=Ma,this.normalRenderTarget=new le(this.width,this.height,{minFilter:Fi,magFilter:Fi,type:ne,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);let o=this.normalTexture?1:0,r=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=o,this.gtaoMaterial.defines.DEPTH_SWIZZLING=r,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=o,this.pdMaterial.defines.DEPTH_SWIZZLING=r,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=qi(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,o){switch(this._renderGBuffer&&(this.overrideVisibility(),this.renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this.restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this.renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case l.OUTPUT.Off:break;case l.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=o.texture,this.copyMaterial.blending=Te,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=Te,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=Te,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=Te,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=o.texture,this.copyMaterial.blending=Te,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}renderPass(e,t,o,r,i){e.getClearColor(this.originalClearColor);let n=e.getClearAlpha(),u=e.autoClear;e.setRenderTarget(o),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.fsQuad.material=t,this.fsQuad.render(e),e.autoClear=u,e.setClearColor(this.originalClearColor),e.setClearAlpha(n)}renderOverride(e,t,o,r,i){e.getClearColor(this.originalClearColor);let n=e.getClearAlpha(),u=e.autoClear;e.setRenderTarget(o),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=u,e.setClearColor(this.originalClearColor),e.setClearAlpha(n)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(o){t.set(o,o.visible),(o.isPoints||o.isLine)&&(o.visible=!1)})}restoreVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(o){let r=t.get(o);o.visible=r}),t.clear()}generateNoise(e=64){let t=new ui,o=e*e*4,r=new Uint8Array(o);for(let n=0;n<e;n++)for(let u=0;u<e;u++){let g=n,f=u;r[(n*e+u)*4]=(t.noise(g,f)*.5+.5)*255,r[(n*e+u)*4+1]=(t.noise(g+e,f)*.5+.5)*255,r[(n*e+u)*4+2]=(t.noise(g,f+e)*.5+.5)*255,r[(n*e+u)*4+3]=(t.noise(g+e,f+e)*.5+.5)*255}let i=new oi(r,e,e,Ta,xa);return i.wrapS=mt,i.wrapT=mt,i.needsUpdate=!0,i}};Vt.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var qa={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Q(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var St=class l extends ee{constructor(e,t,o,r){super(),this.strength=t!==void 0?t:1,this.radius=o,this.threshold=r,this.resolution=e!==void 0?new j(e.x,e.y):new j(256,256),this.clearColor=new Q(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);this.renderTargetBright=new le(i,n,{type:ne}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let m=0;m<this.nMips;m++){let T=new le(i,n,{type:ne});T.texture.name="UnrealBloomPass.h"+m,T.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(T);let p=new le(i,n,{type:ne});p.texture.name="UnrealBloomPass.v"+m,p.texture.generateMipmaps=!1,this.renderTargetsVertical.push(p),i=Math.round(i/2),n=Math.round(n/2)}let u=qa;this.highPassUniforms=X.clone(u.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new V({uniforms:this.highPassUniforms,vertexShader:u.vertexShader,fragmentShader:u.fragmentShader}),this.separableBlurMaterials=[];let g=[3,5,7,9,11];i=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);for(let m=0;m<this.nMips;m++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(g[m])),this.separableBlurMaterials[m].uniforms.invSize.value=new j(1/i,1/n),i=Math.round(i/2),n=Math.round(n/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let f=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=f,this.bloomTintColors=[new B(1,1,1),new B(1,1,1),new B(1,1,1),new B(1,1,1),new B(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let v=je;this.copyUniforms=X.clone(v.uniforms),this.blendMaterial=new V({uniforms:this.copyUniforms,vertexShader:v.vertexShader,fragmentShader:v.fragmentShader,blending:ei,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Q,this.oldClearAlpha=1,this.basic=new pt,this.fsQuad=new De(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let o=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(o,r);for(let i=0;i<this.nMips;i++)this.renderTargetsHorizontal[i].setSize(o,r),this.renderTargetsVertical[i].setSize(o,r),this.separableBlurMaterials[i].uniforms.invSize.value=new j(1/o,1/r),o=Math.round(o/2),r=Math.round(r/2)}render(e,t,o,r,i){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();let n=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),i&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=o.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=o.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let u=this.renderTargetBright;for(let g=0;g<this.nMips;g++)this.fsQuad.material=this.separableBlurMaterials[g],this.separableBlurMaterials[g].uniforms.colorTexture.value=u.texture,this.separableBlurMaterials[g].uniforms.direction.value=l.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[g]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[g].uniforms.colorTexture.value=this.renderTargetsHorizontal[g].texture,this.separableBlurMaterials[g].uniforms.direction.value=l.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[g]),e.clear(),this.fsQuad.render(e),u=this.renderTargetsVertical[g];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,i&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(o),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=n}getSeperableBlurMaterial(e){let t=[];for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(e*e))/e);return new V({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new j(.5,.5)},direction:{value:new j(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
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
				}`})}};St.BlurDirectionX=new j(1,0);St.BlurDirectionY=new j(0,1);var Ya={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var fi=class extends ee{constructor(){super();let e=Ya;this.uniforms=X.clone(e.uniforms),this.material=new Ba({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new De(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,o){this.uniforms.tDiffuse.value=o.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},ba.getTransfer(this._outputColorSpace)===ya&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===da?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===ma?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===pa?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ti?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===va?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ga&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var ae=(l,e,t)=>new B(l,e,t),{clamp:Ie,lerp:Se,smoothstep:eo}=wa,Qa=l=>(l=Ie(l,0,1),l*l*l*(l*(l*6-15)+10)),hi=l=>1-(1-Ie(l,0,1))**3,mi=`
vec3 gokRenk(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.030,.085,.42),vec3(.0075,.019,.125),1.-exp(-y*7.5)); c=mix(c,vec3(.0014,.0026,.014),1.-exp(-y*3.));
  float g=max(dot(normalize(vec3(d.x,d.y*1.6,d.z)),normalize(vec3(.30,.05,-1.))),0.); return c+vec3(.22,.44,1.)*(pow(g,26.)*.55+pow(g,6.)*.13)*exp(-y*4.2); }`,Ki=`bool bozuk(vec3 c){ return any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u))); }
vec3 saglam(vec3 c,vec3 y){ return bozuk(c)?y:min(max(c,vec3(0.)),vec3(40.)); }
`,pi=Da;pi.fog_pars_vertex=`#ifdef USE_FOG
varying float vFogDepth; varying vec3 vYer;
#endif`;pi.fog_vertex=`#ifdef USE_FOG
vFogDepth=-mvPosition.z; { vec4 fw=vec4(transformed,1.);
#ifdef USE_INSTANCING
fw=instanceMatrix*fw;
#endif
vYer=(modelMatrix*fw).xyz; }
#endif`;pi.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor; varying float vFogDepth; varying vec3 vYer; uniform float fogDensity;
`+Ki+mi+`
#endif`;pi.fog_fragment=`#ifdef USE_FOG
{ float u=1.-exp(-pow(max(vFogDepth*fogDensity,0.),1.7)); u*=mix(1.,.6,smoothstep(4.,60.,vYer.y)); gl_FragColor.rgb=mix(gl_FragColor.rgb,gokRenk(normalize(vYer-cameraPosition))*.92,u); gl_FragColor.rgb=saglam(gl_FragColor.rgb,vec3(.02,.05,.28)); }
#endif`;var Oe=(l,e)=>{let t=Math.sin(l*127.1+e*311.7)*43758.5453;return t-Math.floor(t)},to=(l,e)=>{let t=Math.floor(l),o=Math.floor(e),r=l-t,i=e-o,n=r*r*(3-2*r),u=i*i*(3-2*i);return Se(Se(Oe(t,o),Oe(t+1,o),n),Se(Oe(t,o+1),Oe(t+1,o+1),n),u)},Qi=(l,e)=>{let t=.55,o=0,r=1;for(let i=0;i<5;i++)o+=t*(1-Math.abs(to(l*r+7.3*i,e*r-3.1*i)*2-1)),r*=2.05,t*=.46;return o},de=ae(62,0,-160),io=50,Lt=.92,vo=(l,e)=>{let t=Math.hypot(l-de.x,e-de.z),o=Math.max(0,1-t/40);return t>40?0:io*o**1.32*(.86+.2*Qi(l*.07,e*.07))+o*(Qi(l*.16,e*.16)-.7)*5},ao=(l,e)=>Math.hypot(l/1.12,(Math.min(e,-55)+55)/1.2),Ka=(l,e)=>{let t=eo(ao(l,e)-90,-4,74),o=Qi(l*.021,e*.021);return Math.max(-7+t*(6+74*Math.max(0,o-.42)**1.15+6*to(l*.09,e*.09)),vo(l,e)-2.2*(1-t))},Za={value:0};function Et(l,{kat:e=.3,guc:t=.5,kes:o=null,sicak:r=null,ic:i=.32,ozel:n=""}={}){return l.onBeforeCompile=u=>{u.uniforms.uKes=o||{value:1e4},u.uniforms.uSicak=r||{value:0},u.vertexShader=u.vertexShader.replace("#include <common>",`#include <common>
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
#endif`),u.fragmentShader=u.fragmentShader.replace("#include <common>",`#include <common>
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
        #include <opaque_fragment>`)},l.customProgramCacheKey=()=>"pla"+e+t+i+n.length+!!o,l}var Xa=l=>{let e=new za({depthPacking:Ea,side:2});return e.onBeforeCompile=t=>{t.uniforms.uKes=l,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying float vGy;`).replace("#include <project_vertex>",`#include <project_vertex>
vGy=(modelMatrix*vec4(transformed,1.)).y;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying float vGy; uniform float uKes;`).replace("void main() {",`void main() {
if(vGy>uKes) discard;`)},e},$a=`
  float ph=vYer.y/${Lt.toFixed(2)}, w=fwidth(ph), a=clamp(1.25-w*1.35,0.,1.), f=fract(ph), yat=sqrt(max(1e-4,1.-nW.y*nW.y)); vec3 yon=normalize(vec3(nW.x,0.,nW.z)+1e-5);
  float eg=yat/max(nW.y,.08), kk=clamp(eg*.62,.16,1.), q=clamp(f/kk,0.,1.)*1.5708; vec3 nB=f<kk?normalize(yon*cos(q)+vec3(0.,sin(q)+.06,0.)):vec3(0.,1.,0.);
  nW=normalize(mix(nW,nB,a*.86)); float no=floor(ph)*${Lt.toFixed(2)}, dal=sin(vYer.x*.07)*1.4+sin(vYer.z*.09+1.)*1.4;
  vec3 r=mix(vec3(.007,.014,.085),vec3(.018,.050,.60),step(3.,no+dal*.3)); r=mix(r,vec3(.17,.36,.92),step(17.,no+dal)); r=mix(r,vec3(.86,.90,1.),step(26.,no+dal));
  diffuseColor.rgb=r*(1.-a*.52*(1.-smoothstep(0.,.20,f))); `;function go(l){let e=new Ga,t=l.split(" ");for(let o=0;o<t.length;){let r=t[o++],i=()=>+t[o++];r==="M"?e.moveTo(i(),i()):r==="L"?e.lineTo(i(),i()):r==="Q"?e.quadraticCurveTo(i(),i(),i(),i()):r==="C"?e.bezierCurveTo(i(),i(),i(),i(),i(),i()):r==="Z"&&e.currentPath.closePath()}return e.toShapes(!1)}var yt=(l,e,t,o,r,i)=>{let n=new gt(o,r,i);return n.translate(l+o/2,e+r/2,t+i/2),n},di=24,Yi=1.5;function xo(l){let e=l.attributes.position,t=l.attributes.normal;l.computeBoundingBox();let{min:o,max:r}=l.boundingBox,i=(r.z-o.z)*1e-4;for(let n=0;n<e.count;n+=3)for(let[u,g]of[[r.z,1],[o.z,-1]])if([0,1,2].every(f=>Math.abs(e.getZ(n+f)-u)<i)){let[f,v,m,T,p,M]=[0,1,2].flatMap(D=>[e.getX(n+D),e.getY(n+D)]),C=((m-f)*(M-v)-(p-f)*(T-v))*g,S=Math.max(Math.hypot(m-f,T-v),Math.hypot(p-m,M-T),Math.hypot(f-p,v-M));for(let D=0;D<3;D++)t.setXYZ(n+D,0,0,g),C<S*S*.002&&e.setXYZ(n+D,f,v,u)}}function Ja(l,e,t,o){let r=[...e],i=[],n=0,u=0,g=0;r.forEach((b,E)=>{let[k,A]=l.g[b];i.push([n,A]);let P=A.match(/-?\d+(\.\d+)?/g).map(Number).filter((U,_)=>!(_%2));E||(u=Math.min(...P)),E===r.length-1&&(g=n+Math.max(...P)),n+=k*1.03});let f=di/(g-u),v=l.buyuk*f,m=[];for(let[b,E]of i)for(let k of go(E)){let A=new Vi(k,{depth:Yi/f,bevelEnabled:!0,bevelThickness:.09/f,bevelSize:.07/f,bevelOffset:-.07/f,bevelSegments:2,curveSegments:7});xo(A),A.translate(b-u,0,0),m.push(A);let P=new Oa(k,7).toNonIndexed();P.translate(b-u,0,(Yi-.02)/f),m.push(P)}let T=Tt(m);T.scale(f,f,f),T.translate(-di/2,t,-Yi/2);let p=7.4,M=.27,C=v*(o?1.13:.95),S=di-.2,D=-S/2,w=-p,z=[yt(D,t,w,S,C,M),yt(D,t,w,M,C,p),yt(-D-M,t,w,M,C,p),yt(D,t,-M-.1,S,C,M),yt(D,t,w,S,M,p)];for(let b=1;b<5;b++)z.push(yt(D+S/5*b-M/2,t,w,M,C,p));return{harf:T,govde:Tt(z),H:v,ust:t+v*(e.includes("\u0130")?1.235:1)}}function Mo(){let l=new ii,e=new Mt({color:"#c99a3c",metalness:1,roughness:.27}),t=new Mt({color:"#b9c0cc",metalness:1,roughness:.32}),o=new Mt({color:"#0c1022",metalness:.2,roughness:.42}),r=new it({color:"#0b1130",roughness:.3,clearcoat:.8,clearcoatRoughness:.15}),i=(v,m,T=0,p=0,M=0)=>{let C=new I(v,m);return C.position.set(T,p,M),l.add(C),C};i(new Fa([[.13,0],[.2,0],[.62,.62],[.86,.74],[.86,.9]].map(v=>new j(...v)),40),e),i(new kt(1.02,1.02,.55,6),e,0,1.16),i(new gt(3.1,1.7,2.4),o,.35,2.25),i(new kt(.27,.27,1.1,20),t,0,3.5);for(let v=0;v<9;v++)i(new kt(1.32,1.32,.2,40),t,0,4.05+v*.42);i(new kt(.72,.72,4,24),t,0,5.7),i(new gt(4.6,5.2,1.5),r,0,6.3,-2.1),i(new gt(4.6,1.3,4),r,0,8.6,-.8);let n=new I(new gt(260,.34,.34),t);n.position.set(0,7.2,-3.4),l.add(n);let u=n.clone();u.position.y=5,l.add(u);let g=new I(new si(.17,16,10),new pt({color:new Q(9,3.4,.9),fog:!1}));g.position.y=-.06,l.add(g);let f=new Li("#ffd3a3",0,40,1.7);return f.position.set(0,-.1,1.6),l.add(f),l.traverse(v=>{v.isMesh&&v!==g&&v!==n&&v!==u&&(v.castShadow=!0)}),{g:l,kor:g,isik:f,ray:[n,u]}}var oo="varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }";function To(l){let e=new ai,t=(i,n,u,g,f,v)=>{let m=new I(new xt(i,n),new pt({color:new Q(...v),side:2}));m.position.set(u,g,f),m.lookAt(0,0,0),e.add(m)};e.add(new I(new si(50,24,16),new V({side:1,vertexShader:oo,fragmentShader:mi+"varying vec3 v; void main(){ vec3 d=normalize(v); gl_FragColor=vec4(gokRenk(d)*1.25+(d.y<0.?vec3(.0,.004,.03):vec3(0.)),1.); }"}))),t(16,22,-26,20,16,[9,10,12]),t(30,5,4,32,6,[6,7,9]),t(5,26,30,10,-8,[1.2,2.6,9]),t(40,2.2,0,3,34,[1.2,1.6,3]);let o=new Ua(l),r=o.fromScene(e,.02).texture;return o.dispose(),r}var So={uniforms:{tDiffuse:{value:null}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:Ki+"uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; if(bozuk(c)){ vec3 y=vec3(0.); float n=0.; ivec2 b=textureSize(tDiffuse,0)-1,p=ivec2(gl_FragCoord.xy); for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++){ vec3 k=texelFetch(tDiffuse,clamp(p+ivec2(i,j),ivec2(0),b),0).rgb; if(!bozuk(k)){ y+=k; n+=1.; } } c=n>0.?y/n:vec3(.02,.05,.28); } gl_FragColor=vec4(saglam(c,vec3(.02,.05,.28)),1.); }"},Eo={uniforms:{tDiffuse:{value:null},t:{value:0},oran:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float t,oran; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec2 c=vUv-.5, e=c*vec2(min(oran,1.6)*.8,1.); float r2=dot(e,e); vec2 k=c*r2*.0035; vec3 q=vec3(texture2D(tDiffuse,vUv-k).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+k).b);
    float l=dot(q,vec3(.2126,.7152,.0722)); q=mix(vec3(l),q,1.1); q=mix(q,q*q*(3.-2.*q),.34); q+=vec3(-.004,.004,.022)*(1.-l)*(1.-l); q*=1.-.42*smoothstep(.12,.75,r2); q+=(h(vUv*917.+fract(t))-.5)*.016; gl_FragColor=vec4(q,1.); }`},Fe=()=>new Promise(l=>setTimeout(l));async function er(l,{font:e,urun:t,ikili:o,foto:r,sakin:i=!1,ustBosluk:n=()=>78,bitince:u=()=>{},basladi:g=()=>{},poster:f=null,cek:v=0}){let m=matchMedia("(pointer:coarse)").matches||innerWidth<760,T=new Na({canvas:l,antialias:!1,powerPreference:"high-performance"});T.toneMapping=ti,T.toneMappingExposure=1.05,T.shadowMap.enabled=!0,T.shadowMap.type=fa;let p=new ai,M=new Nt(34,1,.5,620);p.fog=new ka(1850568,.005),p.environment=To(T),p.environmentIntensity=.42;let C=new I(new si(560,32,20),new V({side:1,depthWrite:!1,vertexShader:oo,fragmentShader:mi+"varying vec3 v; void main(){ gl_FragColor=vec4(gokRenk(normalize(v)),1.); }"}));C.renderOrder=-1,C.frustumCulled=!1,p.add(C);let S=new Gi("#f3f6ff",3.5);S.castShadow=!0,S.shadow.mapSize.setScalar(m?1024:2048),S.shadow.bias=-4e-4,S.shadow.normalBias=.06,S.shadow.radius=5,p.add(S,S.target);let D=new Gi("#4d84ff",3.2);D.position.set(60,26,-90),p.add(D);let w=a=>(a.castShadow=a.receiveShadow=!0,a);await Fe();let z=(a,s,d,c,h,x,R)=>{let N=new xt(a,s,h,x);N.rotateX(-Math.PI/2),N.translate(d,0,c);let ie=N.attributes.position;for(let W=0;W<ie.count;W++)ie.setY(W,R(ie.getX(W),ie.getZ(W)));return N.computeVertexNormals(),N},b=z(430,405,0,-142.5,m?200:320,m?190:304,Ka);{let a=b.attributes.position;for(let s=0;s<a.count;s++)Math.hypot(a.getX(s)-de.x,a.getZ(s)-de.z)<36&&a.setY(s,-9)}await Fe();let E={value:io*.1},k={value:.7},A=z(82,82,de.x,de.z,m?90:140,m?90:140,Ka);p.add(w(new I(b,Et(new Mt({roughness:.46}),{ozel:$a}))));let P=w(new I(A,Et(new Mt({roughness:.44,side:2}),{ozel:$a,kes:E,sicak:k})));p.add(P),P.customDepthMaterial=Xa(E),A.computeBoundingBox();let U=A.boundingBox.max.y,_=4*Lt,y=_,H=0,O=0,ce=A.clone(),me=new Float32Array(ce.attributes.position.count);{let a=ce.attributes.position;for(let s=0;s<a.count;s++)me[s]=a.getY(s),a.setY(s,0)}ce.setAttribute("yk",new vt(me,1));let Ee=new I(ce,new V({uniforms:{uKes:E,uUc:{value:ae(0,0,0)}},vertexShader:"attribute float yk; varying float vk; varying vec3 vW; void main(){ vk=yk; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform float uKes; uniform vec3 uUc; varying float vk; varying vec3 vW; void main(){ if(vk<uKes) discard; vec2 g=abs(fract(vW.xz/1.6)-.5); float cizgi=max(smoothstep(.36,.44,max(g.x,g.y)),1.-smoothstep(1.2,2.6,vk-uKes)), y=exp(-distance(vW.xz,uUc.xz)*.32); vec3 c=mix(vec3(.012,.03,.2),vec3(.16,.34,.95),cizgi); gl_FragColor=vec4(c*(.5+y)+vec3(3.4,1.2,.3)*cizgi*y*y,1.); }"}));p.add(Ee),await Fe();let pe=m,ye=0,L=!1,we=m?512:1024,q=new Ht(new xt(520,520),{textureWidth:we,textureHeight:we,clipBias:.02,multisample:m?0:4,shader:{name:"su",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},t:{value:0},sis:{value:.005}},vertexShader:"uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vW; void main(){ vU=textureMatrix*vec4(position,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:Ki+mi+`uniform sampler2D tDiffuse; uniform float t,sis; varying vec4 vU; varying vec3 vW;
      float hh(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
      float dalga(vec2 p){ return n2(p*.11+vec2(t*.05,t*.03))*1.2+n2(p*vec2(.24,.40)-vec2(t*.06,-t*.05))*.42+n2(p*vec2(.62,1.05)+vec2(-t*.10,t*.09))*.10; }
      void main(){ vec3 v=cameraPosition-vW; float d=length(v); v/=d; float e=.12+d*.004, b=dalga(vW.xz); vec2 g=vec2(dalga(vW.xz+vec2(e,0.))-b,dalga(vW.xz+vec2(0.,e))-b)/e; float az=1./(1.+d*.012); vec3 n=normalize(vec3(-g.x*.17*az,1.,-g.y*.17*az));
        vec2 u=vU.xy/vU.w+n.xz*vec2(.030,.085); vec3 y=vec3(0.); float tp=0.; for(int i=-4;i<=4;i++){ float k=exp(-float(i*i)*.11); y+=saglam(texture2D(tDiffuse,clamp(u+vec2(0.,float(i)*.0030),.001,.999)).rgb,vec3(.01,.03,.16))*k; tp+=k; } y/=tp; y=mix(vec3(dot(y,vec3(.2126,.7152,.0722)))*vec3(.45,.62,1.25),y,.72)*.82;
        float fr=mix(.16,1.,pow(1.-clamp(dot(v,n),0.,1.),3.2)); vec3 c=mix(vec3(.004,.010,.062),y,fr); vec3 L=normalize(vec3(-.55,.62,.5)); c+=vec3(.6,.75,1.)*pow(max(dot(reflect(-L,n),v),0.),240.)*1.6;
        float s=1.-exp(-pow(d*sis,1.7)); gl_FragColor=vec4(saglam(mix(c,gokRenk(normalize(-v))*.92,s),vec3(.01,.03,.16)),1.); }`}});q.rotation.x=-Math.PI/2,q.position.set(0,0,-100);let _e=q.onBeforeRender;q.onBeforeRender=(a,s,d)=>{if(s.overrideMaterial||pe&&ye%2&&L)return;L=!0;let c=d.projectionMatrix.elements;c[8]*=-1,_e.call(q,a,s,d),c[8]*=-1},p.add(q),await Fe();let Ue={value:0},qe={value:1},Ye={value:.18},Ae=Ja(e,"BASALIM",.5,!1),ue=Ja(e,"F\u0130KR\u0130N\u0130",.5+Ae.H+.16,!0),be=ue.ust,ve={roughness:.42,clearcoat:m?0:.25,clearcoatRoughness:.4,side:2},Pe=Et(new it({color:"#f3f6ff",...ve}),{kat:.15,guc:.5,ic:.84,kes:Ue,sicak:qe}),Gt=Et(new it({color:"#1530ff",...ve}),{kat:.15,guc:.45,kes:Ue,sicak:Ye}),ze=new ii;ze.add(w(new I(Tt([Ae.harf,ue.harf]),Pe)),w(new I(Tt([Ae.govde,ue.govde]),Gt))),p.add(ze),ze.children.forEach(a=>{a.customDepthMaterial=Xa(Ue)});let wt=new it({color:"#070c26",roughness:.5,metalness:.25,clearcoat:m?0:.5,clearcoatRoughness:.35}),Re=(a,s,d,c)=>{let h=new Ia,x=1.6,R=d/2,N=c/2;h.moveTo(-R+x,-N),h.lineTo(R-x,-N),h.quadraticCurveTo(R,-N,R,-N+x),h.lineTo(R,N-x),h.quadraticCurveTo(R,N,R-x,N),h.lineTo(-R+x,N),h.quadraticCurveTo(-R,N,-R,N-x),h.lineTo(-R,-N+x),h.quadraticCurveTo(-R,-N,-R+x,-N);let ie=new Vi(h,{depth:.5,bevelEnabled:!0,bevelSize:.12,bevelThickness:.12,bevelSegments:2,curveSegments:8});ie.rotateX(-Math.PI/2);let W=w(new I(ie,wt));W.position.set(a,-.12,s),p.add(W)};Re(0,-3,31,17),await Fe();let Be={};for(let a of t){let s=new zt,d=(h,x,R)=>new h(o,a.y[x],R),c=(h,x)=>new vt(h,3,x);s.setAttribute("position",c(d(Int16Array,0,a.n*3),!0)),s.setAttribute("normal",c(d(Int8Array,1,a.n*3),!0)),s.setAttribute("color",c(Float32Array.from(d(Uint8Array,2,a.n*3),h=>(h/255)**2))),s.setAttribute("prm",c(d(Uint8Array,3,a.n*3),!0)),s.setIndex(new vt(d(a.n>65535?Uint32Array:Uint16Array,4,a.t),1)),Be[a.ad]={g:s,s:a.s}}let ot=Et(new it({vertexColors:!0,roughness:1,metalness:1,clearcoat:m?0:.15,clearcoatRoughness:.4,defines:{STANDARD:"",PHYSICAL:"",PRM:""}}),{kat:.13,guc:.42}),Ve=(a,s,d,c,h)=>{let x=w(new I(Be[a].g,ot));x.scale.setScalar(Be[a].s*c),x.position.set(s,.5,d),x.rotation.y=h,p.add(x)},F=ae(-80,0,-4);Ve("taki",F.x-25,F.z-5,.066,.3),Ve("kalemlik",F.x-1.5,F.z+6,.08,.1),Ve("bebek",F.x+13,F.z-10,.074,.04),Ve("organizer",F.x+27,F.z+1,.072,-.2),Re(F.x-25,F.z-5,23,11),Re(F.x-1.5,F.z+6,19,11),Re(F.x+13,F.z-10,23,8),Re(F.x+27,F.z+1,18,12);let st=[],rt=.5+Ae.H+.45;{let a=t.filter(s=>/^kalem\d/.test(s.ad));a.forEach((s,d)=>{let c=w(new I(Be[s.ad].g,ot)),h=s.ad==="kalem11"?d-1:d;c.scale.setScalar(s.s*di/240),c.position.set(0,rt,-4.4),c.visible=!1,ze.add(c),st.push({m:c,t:3.5+h*7%a.length/a.length*.8})})}await Fe();let te=ae(-15,0,-92),Qe=[{h:ae(0,12.5,-1.5),W:27.5,H:26.5,yaw:-9,pit:3.2,dW:25.5,dH:27},{h:ae(F.x+2,9.6,F.z-2),W:66,H:26,yaw:9,pit:7,dW:20,dH:24,dh:ae(F.x-1.5,7.6,F.z+4)},{h:ae(te.x,7.6,te.z),W:25,H:21,yaw:24,pit:9,dW:21,dH:20},{h:ae(de.x,29,de.z),W:78,H:72,yaw:-17,pit:4,dW:52,dH:76}],bt=[.5,.385,.93,.5],nt=[.675,.545,.6,.81],fe=Math.PI/180,Ke=(a,s,d,c,h)=>{let x=Math.tan(s*fe/2);return Math.max((h?a.dH:a.H)/(2*x*c[3]),(h?a.dW:a.W)/(2*x*d*c[2]))},lt=(a,s,d=ae(0,0,0))=>d.set(Math.sin(a)*Math.cos(s),Math.sin(s),Math.cos(a)*Math.cos(s)),Ze=[[34,2,nt,!1],[46,.47,bt,!0]].flatMap(([a,s,d,c])=>Qe.map(h=>{let x=new Nt(a,s,.5,600),R=c&&h.dh||h.h;return x.setViewOffset(s,1,(.5-d[0])*s,.5-d[1],s,1),x.position.copy(lt(h.yaw*fe,h.pit*fe).multiplyScalar(Ke(h,a,s,d,c)).add(R)),x.lookAt(R),x.updateMatrixWorld(),{c:x,dk:c}})),Xe=(a,s)=>Ze.some(({c:d,dk:c})=>{let h=ae(a,2,s).project(d);return h.z<1&&h.y>-1.25&&h.y<(c?-.18:.02)&&Math.abs(h.x)<1.05&&(c||h.x<-.12||h.y<-.72)});await Fe();let $e=r.map(Wa),he=new ii,Wt=Et(new it({color:"#f3f6ff",roughness:.45,clearcoat:m?0:.2}),{kat:.13,guc:.4}),jt=new Q(1.95,1.55,1.16);{let a=Wi({foto:r});he.add(w(new I(a.parca[0].geo,Wt))),a.sus.children.filter(s=>s.isPointLight).forEach(s=>a.sus.remove(s)),a.sus.children.forEach(s=>{s.material.color=jt}),he.add(a.sus),he.scale.setScalar(.125),he.position.set(te.x,.5,te.z),p.add(he),Re(te.x,te.z,25,25)}let qt=new Li("#ffb566",190,60,1.8);qt.position.set(te.x+6,8,te.z+16),p.add(qt);let Yt=m?7:13,vi=Wi({foto:[]}).parca[0].geo,Je=Tt([0,1,2,3].map(a=>{let s=new xt(100,97.4);return s.translate(0,59.5,55.4),s.rotateY(a*Math.PI/2),s})),Le=[],ge=[],et=(a,s)=>!Xe(a,s)&&ao(a,s)<82&&Math.hypot(a-de.x,s-de.z)>44&&Math.hypot(a-te.x,s-te.z)>21&&!(a>-27&&a<21&&s>-22)&&!(Math.abs(a-F.x-2)<34&&s>-32)&&ge.every(([d,c])=>Math.hypot(d-a,c-s)>9);for(let a=0;ge.length<Yt*5&&a<9e3;a++){let s=Se(-82,84,Oe(a,3.7)),d=Se(-150,-8,Oe(a,9.1));et(s,d)&&ge.push([s,d])}let xe=new Bi(vi,Wt,ge.length),gi=$e.map(a=>{let s=new Bi(Je,new pt({map:a,color:jt}),Yt);return s.frustumCulled=!1,s.count=0,s});xe.castShadow=!m,xe.frustumCulled=!1,ge.forEach(([a,s],d)=>{let c=gi[d%5];Le.push({x:a,z:s,olc:.021+.013*Oe(a,s),don:Oe(s,a)*6.3,f:Oe(a,s+2)*6.3,m:c,j:c.count++})}),p.add(xe,...gi);let ct=new Ra,Zi=a=>{Le.forEach((s,d)=>{ct.position.set(s.x,-.25+Math.sin(a*.8+s.f)*.16,s.z),ct.rotation.set(Math.sin(a*.6+s.f)*.03,s.don+a*.04,Math.cos(a*.7+s.f)*.03),ct.scale.setScalar(s.olc),ct.updateMatrix(),xe.setMatrixAt(d,ct.matrix),s.m.setMatrixAt(s.j,ct.matrix)}),xe.instanceMatrix.needsUpdate=!0,gi.forEach(s=>s.instanceMatrix.needsUpdate=!0)};Zi(0),await Fe();let Me=Mo();p.add(Me.g);let Xi=(a,s,d,c,h)=>{let x=new zt;x.setAttribute("position",new vt(s,3)),x.setAttribute("r",new vt(new Float32Array(a*3).map(Math.random),3));let R=new Ha(x,new V({transparent:!0,depthWrite:!1,blending:ei,uniforms:{t:Za,...d},vertexShader:"attribute vec3 r; uniform float t; varying float a; "+c,fragmentShader:"varying float a; "+h}));return R.frustumCulled=!1,p.add(R),R},$i=m?500:1300,Ji=90,xi={value:1},Mi={value:1},Ti={value:1},so=Xi($i,Float32Array.from({length:$i*3},(a,s)=>s%3===1?Math.random()*46:s%3?Se(-170,40,Math.random()):Se(-75,85,Math.random())),{b:xi},"uniform float b; void main(){ vec3 p=position; p.y=mod(p.y+t*(.25+r.x*.5),46.); p.x+=sin(t*.3+r.y*6.3)*1.6; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; float d=-m.z; gl_PointSize=min(b*(.05+r.z*.09)/d,b*.012); a=(.35+.65*r.y)*smoothstep(3.,12.,d)*exp(-d*.012)*(.6+.4*sin(t*1.3+r.x*30.)); }","void main(){ gl_FragColor=vec4(vec3(.55,.75,1.3)*a*smoothstep(.5,.05,length(gl_PointCoord-.5))*.55,1.); }"),ea=Xi(Ji,new Float32Array(Ji*3),{b:xi,o:Mi,g:Ti},"uniform float b,o; void main(){ float f=fract(t*(.7+r.x)+r.y*7.), an=r.z*6.283; vec3 p=vec3(cos(an),0.,sin(an))*f*(1.+r.x*2.6)*o; p.y=(f*(1.6+r.y*2.)-f*f*4.6)*o; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=max(1.5,b*.07*o*(1.-f)/-m.z); a=1.-f; }","uniform float g; void main(){ gl_FragColor=vec4(vec3(5.,1.9,.5)*a*g*smoothstep(.5,.1,length(gl_PointCoord-.5)),1.); }");await Fe();let oe=new ni(T,new le(4,4,{type:ne,samples:m?2:4}));oe.addPass(new li(p,M));let se=m?null:new Vt(p,M,4,4);if(se){se.updateGtaoMaterial({radius:1.5,distanceExponent:1.4,thickness:2,scale:1.25,samples:12,distanceFallOff:1}),se.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:7,radiusExponent:1.4,rings:2,samples:16}),se.blendIntensity=.85;let a=se.render.bind(se);se.render=(...s)=>{let d=[P,Ee,C,so,ea,Me.g].map(c=>[c,c.visible]);d.forEach(([c])=>{c.visible=!1}),a(...s),d.forEach(([c,h])=>{c.visible=h})},oe.addPass(se)}oe.addPass(new at(So));let Qt=new St(new j(256,256),.42,.62,1),ro=Qt.setSize.bind(Qt);Qt.setSize=(a,s)=>ro(pe?a/2:a,pe?s/2:s),oe.addPass(Qt),oe.addPass(new fi);let Kt=new at(Eo);oe.addPass(Kt);let Pt=6,ta=(a,s,d)=>{let c=a/s<1.12,h=c?46:34,x=c?(d+6)/s:Math.max((d+18)/s,.125),R=c?.635:.955;return{dik:c,fov:h,alan:[c?.5:.675,(x+R)/2,c?.93:.6,R-x]}},ut=1,ia=0,aa=0,Rt=!1,re=1,Y=1,Ct=!1,Zt=nt,Ne=v||Math.min(devicePixelRatio||1,m?1.6:2,Math.max(.75,Math.sqrt(44e5/Math.max(1,l.clientWidth*l.clientHeight)))),ft=[],oa=0,ht=!0,K=0,Xt=0,sa=0,ra=0,Si=0,Ei=0,na=null,yi=!1,wi=0,bi=0,Pi=0,tt=0,G=Pt,$t=3.5,Dt=ae(0,0,0),ke=ae(0,0,0),la=()=>{let a=Zt[0]*re,s=Zt[1]*Y,d=Y/2/Math.tan((Ct?46:34)*fe/2),c=aa;if(f&&ut<1){let h=ta(f[0],f[1],f[2]),x=Math.max(re/f[0],Y/f[1]),R=f[0]*x,N=f[1]*x,ie=Qa(ut),W=(Jt,zi)=>Jt+(zi-Jt)*ie;ia||=Ke(Qe[0],h.fov,f[0]/f[1],h.alan,h.dik),a=W(h.alan[0]*R+(re-R)*f[3],a),s=W(h.alan[1]*N+(Y-N)/2,s),d=W(N/2/Math.tan(h.fov*fe/2),d),c=W(ia,c)}if(M.fov=2*Math.atan(Y/2/d)/fe,ft[0]&&(ft[0].u=c),p.fog.density=q.material.uniforms.sis.value=.005*Math.min(1,52/c),M.setViewOffset(re,Y,re/2-a,Y/2-s,re,Y),se){let h=se.gtaoMaterial.uniforms;h.cameraProjectionMatrix.value.copy(M.projectionMatrix),h.cameraProjectionMatrixInverse.value.copy(M.projectionMatrixInverse),se.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(M.projectionMatrixInverse)}},Ri=()=>{re=l.clientWidth||1,Y=l.clientHeight||1,{dik:Ct,alan:Zt}=ta(re,Y,n()),M.aspect=re/Y,T.setPixelRatio(Ne),T.setSize(re,Y,!1),oe.setPixelRatio(Ne),oe.setSize(re,Y),xi.value=Y*Ne,Kt.uniforms.oran.value=re/Y,ft=Qe.map(a=>({h:Ct&&a.dh||a.h,u:Ke(a,Ct?46:34,M.aspect,Zt,Ct),yaw:a.yaw*fe,pit:a.pit*fe})),aa=ft[0].u,la(),ht||dt(0)};function dt(a){ye++,T.shadowMap.autoUpdate=!1,T.shadowMap.needsUpdate=!pe||ye%2===1||ht,G+=a,Za.value=q.material.uniforms.t.value=Kt.uniforms.t.value=G;let s=(Z,Ce,We)=>Z+(Ce-Z)*(1-Math.exp(-a*We));i||(K=s(K,Xt,7),Si=s(Si,sa,3.2),Ei=s(Ei,ra,3.2));let d=Ie(G/$t,0,1),c=d<1,h=(be+.1)*d**.86;Ue.value=c?h:1e4,qe.value=c?1:0,Ye.value=c?.18:0;for(let Z of st){let Ce=Ie((G-Z.t)/.62,0,1);Z.m.visible=Ce>0,Z.m.position.y=rt+(1-hi(Ce))*17}!yi&&!Rt&&G>4.9&&(yi=!0,u());{let Z=K>2.72?U:Se(_,U*.5,eo(K,2.08,2.72)),Ce=U/3.4*a;y=i?Z:y+Ie(Z-y,-Ce*1.6,Ce);let We=y>U-.05;O=i?+We:s(O,+We,1.8),H+=a*(Math.abs(Z-y)>.05?6.5:1.3),E.value=We?U+1:Math.floor(y/Lt)*Lt,k.value=.7*(1-O)}if(K<1.35&&G<$t+1.5){let Z=Math.sin(G*9.5)*11.6;Me.g.scale.setScalar(1),Me.g.position.set(Z*(c?1:1-hi((G-$t)*3)*.6),h+.04+hi((G-$t)/1.4)*34,.1),Me.isik.intensity=c?62+Math.sin(G*40)*9:0,Mi.value=1,Ti.value=c?1:0}else{Me.g.scale.setScalar(2.1);let Z=H,Ce=Math.min(E.value,U),We=Math.max(.6,25*(1-Math.min(1,Ce/U)**.72))*(1-O);Me.g.position.set(de.x+Math.cos(Z)*We,Ce+.1+O*5,de.z+Math.sin(Z)*We),Me.isik.intensity=58*(1-O*.8),Me.ray.forEach(uo=>{uo.visible=K>2.12}),Mi.value=2.4,Ti.value=1-O}ea.position.copy(Me.g.position),Ee.position.y=E.value,Ee.material.uniforms.uUc.value.copy(Me.g.position),he.rotation.y=.5+Math.sin(G*.16)*.35+(K-2)*.9,Zi(G),ut<1&&!Rt&&G>Pt+.7&&(ut=Math.min(1,ut+a/2.4),la());let x=Math.min(2,Math.floor(K)),R=Qa(K-x),N=ft[x],ie=ft[x+1],W=K<1?1-hi(G/4.6):0;ke.lerpVectors(N.h,ie.h,R);let Jt=Se(N.yaw,ie.yaw,R)+Si*.085+(i?0:Math.sin(G*.13)*.012)+W*.55,zi=Ie(Se(N.pit,ie.pit,R)+Math.sin(R*Math.PI)*.05-Ei*.035+W*.1,.02,1);lt(Jt,zi,Dt).multiplyScalar(Se(N.u,ie.u,R)*(1-W*.42)).add(ke),Dt.y=Math.max(1.6,Dt.y-W*5),M.position.copy(Dt),M.lookAt(ke.x,ke.y-W*4.5,ke.z),C.position.copy(Dt);let Ni=x===2&&R>.4?62:34,Ge=S.shadow.camera;Ge.right!==Ni&&(Ge.left=Ge.bottom=-Ni,Ge.right=Ge.top=Ni,Ge.near=10,Ge.far=260,Ge.updateProjectionMatrix()),S.target.position.set(ke.x,6,ke.z),S.position.set(ke.x-62,74,ke.z+58),se&&(se.enabled=!c&&tt<2&&K<2.6),oe.render(a),ht&&!Rt&&(ht=!1,g())}let yo=Ne,ca=m?.85:.62,Ci=()=>{tt++,pe=!0,tt===1&&(Ne=Math.max(ca,Ne*.86)),tt===2&&(S.shadow.mapSize.x>1024&&(S.shadow.mapSize.setScalar(1024),S.shadow.map?.dispose(),S.shadow.map=null),q.getRenderTarget().setSize(512,512)),tt>2&&(Ne=Math.max(ca,Ne*.8)),Ri()},no=0,ua=1,_t=[],Di=99;function lo(a){let s=(a-wi)/1e3;if(wi=a,s>.002&&s<.1&&(_t.push(s),_t.length===40&&(_t.sort((c,h)=>c-h),Di=Math.min(Di,_t[8]),_t=[],ua=Math.max(1,Math.floor(1/Di/58)))),_i+=s,++no%ua)return;let d=_i;if(_i=0,dt(Ie(d,.001,.05)),d<.25&&G>Pt+.6&&(bi+=d,++Pi===24)){let c=bi/Pi;bi=Pi=0,oa=1/c,c>1/46?(++Ui>1||c>1/30)&&(Ui=0,tt<6&&Ci()):Ui=0}}let _i=0,Ui=0;f&&!i&&(ut=0),Ri();{let a=new ai,s=new xt(1,1),d=async(c,h)=>{T.setRenderTarget(c);let x=T.compileAsync(h,M);T.setRenderTarget(null),await x};a.fog=p.fog;for(let c of oe.passes)for(let h of Object.values(c).flat())h?.isMaterial&&c!==oe.passes.at(-1)&&a.add(new I(s,h));await d(oe.readBuffer,p),await d(oe.readBuffer,a),await d(null,new I(s,Kt.material))}if(!i&&!v){let a=T.getContext(),s=new Uint8Array(4),d=()=>{let c=performance.now();for(let h=0;h<3;h++)dt(0);return a.bindFramebuffer(a.FRAMEBUFFER,null),a.readPixels(0,0,1,1,a.RGBA,a.UNSIGNED_BYTE,s),(performance.now()-c)/3};Rt=!0,d();for(let c=0,h=d();h>13&&c<5;c++,h=d())Ci(),h>40&&Ci(),await new Promise(x=>setTimeout(x));G=Pt,ye=0,y=_,Rt=!1,ht=!0}new ResizeObserver(()=>{(l.clientWidth!==re||l.clientHeight!==Y)&&Ri()}).observe(l);let Ai=a=>{if(i){a&&ht&&dt(0);return}na!==a&&(na=a,wi=performance.now(),T.setAnimationLoop(a?lo:null))};Ai(!0);let co=()=>{let a=new Pa().setFromObject(ze),s=ae(0,0,0),d=[9,9,-9,-9];for(let c=0;c<8;c++){s.set(c&1?a.max.x:a.min.x,c&2?a.max.y:a.min.y,c&4?a.max.z:a.min.z).project(M);let h=(s.x+1)/2,x=(1-s.y)/2;d[0]=Math.min(d[0],h),d[1]=Math.min(d[1],x),d[2]=Math.max(d[2],h),d[3]=Math.max(d[3],x)}return d.map(c=>+c.toFixed(3))};return{ac:Ai,an:()=>{Ai(!1),G=Pt,y=_;for(let a=0;a<3;a++)dt(0)},imlec:(a,s)=>{sa=a,ra=s},git:a=>{let s=Ie(a,0,3);i?s!==K&&(Xt=K=s,dt(0)):Xt=s},sicra:a=>{Xt=K=Ie(a,0,3)},durum:()=>({kademe:tt,olcu:+Ne.toFixed(2),fps:Math.round(oa),ilerleme:+K.toFixed(2),t:+G.toFixed(1),bitti:yi,sinir:co()})}}export{er as dunyaKur};
