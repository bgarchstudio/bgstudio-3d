import{a as ja,b as ji}from"./giris-chunk-6W2DVHHK.js";import{$ as ka,A as ba,Aa as Ga,B as W,C as Pa,Ca as Wa,D as Oi,Da as Tt,E as fe,F as B,G as Ra,H as Ae,I as Ca,J as Q,K as pt,L as vt,M as Bi,N as kt,O as I,P as gt,Q as $,R as V,S as Ht,T as Da,U as xt,V as _a,W as Ua,X as Aa,Y as za,Z as Na,_ as oi,a as ha,aa as Ha,ba as si,ca as ri,d as Me,da as Vi,e as ii,ea as Fa,f as da,g as zt,h as Nt,i as Hi,j as Fi,ja as Ia,k as ma,l as pa,la as Ft,m as va,ma as Oa,n as ai,o as ga,oa as Li,p as xa,pa as Ba,q as mt,qa as ni,r as Ii,s as Ma,t as ue,u as Ta,ua as Va,v as Sa,va as Mt,w as Ea,wa as it,x as ya,xa as La,ya as Gi,z as wa,za as Wi}from"./giris-chunk-OZWR33U6.js";import"./giris-chunk-JV5I6Y74.js";var It=class l extends I{constructor(e,t={}){super(e),this.isReflector=!0,this.type="Reflector",this.camera=new Ht;let o=this,r=t.color!==void 0?new Q(t.color):new Q(8355711),i=t.textureWidth||512,n=t.textureHeight||512,u=t.clipBias||0,v=t.shader||l.ReflectorShader,f=t.multisample!==void 0?t.multisample:4,p=new Da,S=new B,M=new B,g=new B,m=new Ae,E=new B(0,0,-1),D=new Oi,T=new B,U=new B,_=new Oi,w=new Ae,R=this.camera,A=new fe(i,n,{samples:f,type:ue}),N=new V({name:v.name!==void 0?v.name:"unspecified",uniforms:$.clone(v.uniforms),fragmentShader:v.fragmentShader,vertexShader:v.vertexShader});N.uniforms.tDiffuse.value=A.texture,N.uniforms.color.value=r,N.uniforms.textureMatrix.value=w,this.material=N,this.onBeforeRender=function(y,k,b){if(M.setFromMatrixPosition(o.matrixWorld),g.setFromMatrixPosition(b.matrixWorld),m.extractRotation(o.matrixWorld),S.set(0,0,1),S.applyMatrix4(m),T.subVectors(M,g),T.dot(S)>0)return;T.reflect(S).negate(),T.add(M),m.extractRotation(b.matrixWorld),E.set(0,0,-1),E.applyMatrix4(m),E.add(g),U.subVectors(M,E),U.reflect(S).negate(),U.add(M),R.position.copy(T),R.up.set(0,1,0),R.up.applyMatrix4(m),R.up.reflect(S),R.lookAt(U),R.far=b.far,R.updateMatrixWorld(),R.projectionMatrix.copy(b.projectionMatrix),w.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),w.multiply(R.projectionMatrix),w.multiply(R.matrixWorldInverse),w.multiply(o.matrixWorld),p.setFromNormalAndCoplanarPoint(S,M),p.applyMatrix4(R.matrixWorldInverse),D.set(p.normal.x,p.normal.y,p.normal.z,p.constant);let C=R.projectionMatrix;_.x=(Math.sign(D.x)+C.elements[8])/C.elements[0],_.y=(Math.sign(D.y)+C.elements[9])/C.elements[5],_.z=-1,_.w=(1+C.elements[10])/C.elements[14],D.multiplyScalar(2/D.dot(_)),C.elements[2]=D.x,C.elements[6]=D.y,C.elements[10]=D.z+1-u,C.elements[14]=D.w,o.visible=!1;let z=y.getRenderTarget(),q=y.xr.enabled,K=y.shadowMap.autoUpdate;y.xr.enabled=!1,y.shadowMap.autoUpdate=!1,y.setRenderTarget(A),y.state.buffers.depth.setMask(!0),y.autoClear===!1&&y.clear(),y.render(k,R),y.xr.enabled=q,y.shadowMap.autoUpdate=K,y.setRenderTarget(z);let se=b.viewport;se!==void 0&&y.state.viewport(se),o.visible=!0},this.getRenderTarget=function(){return A},this.dispose=function(){A.dispose(),o.material.dispose()}}};It.ReflectorShader={name:"ReflectorShader",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null}},vertexShader:`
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

		}`};var We={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var te=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},ho=new Ua(-1,1,1,-1,0,1),qi=class extends kt{constructor(){super(),this.setAttribute("position",new Bi([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Bi([0,2,0,0,2,0],2))}},mo=new qi,Re=class{constructor(e){this._mesh=new I(mo,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,ho)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var at=class extends te{constructor(e,t){super(),this.textureID=t!==void 0?t:"tDiffuse",e instanceof V?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=$.clone(e.uniforms),this.material=new V({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new Re(this.material)}render(e,t,o){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=o.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var Ot=class extends te{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,o){let r=e.getContext(),i=e.state;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0);let n,u;this.inverse?(n=0,u=1):(n=1,u=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,n,4294967295),i.buffers.stencil.setClear(u),i.buffers.stencil.setLocked(!0),e.setRenderTarget(o),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,4294967295),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},li=class extends te{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var ci=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let o=e.getSize(new W);this._width=o.width,this._height=o.height,t=new fe(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:ue}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new at(We),this.copyPass.material.blending=Me,this.clock=new Ga}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());let t=this.renderer.getRenderTarget(),o=!1;for(let r=0,i=this.passes.length;r<i;r++){let n=this.passes[r];if(n.enabled!==!1){if(n.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(r),n.render(this.renderer,this.writeBuffer,this.readBuffer,e,o),n.needsSwap){if(o){let u=this.renderer.getContext(),v=this.renderer.state.buffers.stencil;v.setFunc(u.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),v.setFunc(u.EQUAL,1,4294967295)}this.swapBuffers()}Ot!==void 0&&(n instanceof Ot?o=!0:n instanceof li&&(o=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new W);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let o=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(o,r),this.renderTarget2.setSize(o,r);for(let i=0;i<this.passes.length;i++)this.passes[i].setSize(o,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var ui=class extends te{constructor(e,t,o=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=o,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Q}render(e,t,o){let r=e.autoClear;e.autoClear=!1;let i,n;this.overrideMaterial!==null&&(n=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:o),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=n),e.autoClear=r}};var Bt={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new W},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new Ae},cameraProjectionMatrixInverse:{value:new Ae},cameraWorldMatrix:{value:new Ae},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new B(-1,-1,-1)},sceneBoxMax:{value:new B(1,1,1)}},vertexShader:`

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
		}`},Vt={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},fi={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function qa(l=5){let e=Math.floor(l)%2===0?Math.floor(l)+1:Math.floor(l),t=po(e),o=t.length,r=new Uint8Array(o*4);for(let n=0;n<o;++n){let u=t[n],v=2*Math.PI*u/o,f=new B(Math.cos(v),Math.sin(v),0).normalize();r[n*4]=(f.x*.5+.5)*255,r[n*4+1]=(f.y*.5+.5)*255,r[n*4+2]=127,r[n*4+3]=255}let i=new ri(r,e,e);return i.wrapS=mt,i.wrapT=mt,i.needsUpdate=!0,i}function po(l){let e=Math.floor(l)%2===0?Math.floor(l)+1:Math.floor(l),t=e*e,o=Array(t).fill(0),r=Math.floor(e/2),i=e-1;for(let n=1;n<=t;){if(r===-1&&i===e?(i=e-2,r=0):(i===e&&(i=0),r<0&&(r=e-1)),o[r*e+i]!==0){i-=2,r++;continue}else o[r*e+i]=n++;i++,r--}return o}var Lt={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:Yi(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new W},cameraProjectionMatrixInverse:{value:new Ae},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function Yi(l,e,t){let o=vo(l,e,t),r="vec3[SAMPLES](";for(let i=0;i<l;i++){let n=o[i];r+=`vec3(${n.x}, ${n.y}, ${n.z})${i<l-1?",":")"}`}return r}function vo(l,e,t){let o=[];for(let r=0;r<l;r++){let i=2*Math.PI*e*r/l,n=Math.pow(r/(l-1),t);o.push(new B(Math.cos(i),Math.sin(i),n))}return o}var hi=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}dot(e,t,o){return e[0]*t+e[1]*o}dot3(e,t,o,r){return e[0]*t+e[1]*o+e[2]*r}dot4(e,t,o,r,i){return e[0]*t+e[1]*o+e[2]*r+e[3]*i}noise(e,t){let o,r,i,n=.5*(Math.sqrt(3)-1),u=(e+t)*n,v=Math.floor(e+u),f=Math.floor(t+u),p=(3-Math.sqrt(3))/6,S=(v+f)*p,M=v-S,g=f-S,m=e-M,E=t-g,D,T;m>E?(D=1,T=0):(D=0,T=1);let U=m-D+p,_=E-T+p,w=m-1+2*p,R=E-1+2*p,A=v&255,N=f&255,y=this.perm[A+this.perm[N]]%12,k=this.perm[A+D+this.perm[N+T]]%12,b=this.perm[A+1+this.perm[N+1]]%12,C=.5-m*m-E*E;C<0?o=0:(C*=C,o=C*C*this.dot(this.grad3[y],m,E));let z=.5-U*U-_*_;z<0?r=0:(z*=z,r=z*z*this.dot(this.grad3[k],U,_));let q=.5-w*w-R*R;return q<0?i=0:(q*=q,i=q*q*this.dot(this.grad3[b],w,R)),70*(o+r+i)}noise3d(e,t,o){let r,i,n,u,f=(e+t+o)*.3333333333333333,p=Math.floor(e+f),S=Math.floor(t+f),M=Math.floor(o+f),g=1/6,m=(p+S+M)*g,E=p-m,D=S-m,T=M-m,U=e-E,_=t-D,w=o-T,R,A,N,y,k,b;U>=_?_>=w?(R=1,A=0,N=0,y=1,k=1,b=0):U>=w?(R=1,A=0,N=0,y=1,k=0,b=1):(R=0,A=0,N=1,y=1,k=0,b=1):_<w?(R=0,A=0,N=1,y=0,k=1,b=1):U<w?(R=0,A=1,N=0,y=0,k=1,b=1):(R=0,A=1,N=0,y=1,k=1,b=0);let C=U-R+g,z=_-A+g,q=w-N+g,K=U-y+2*g,se=_-k+2*g,He=w-b+2*g,Se=U-1+3*g,pe=_-1+3*g,O=w-1+3*g,Ee=p&255,ye=S&255,j=M&255,ot=this.perm[Ee+this.perm[ye+this.perm[j]]]%12,Ce=this.perm[Ee+R+this.perm[ye+A+this.perm[j+N]]]%12,je=this.perm[Ee+y+this.perm[ye+k+this.perm[j+b]]]%12,qe=this.perm[Ee+1+this.perm[ye+1+this.perm[j+1]]]%12,re=.6-U*U-_*_-w*w;re<0?r=0:(re*=re,r=re*re*this.dot3(this.grad3[ot],U,_,w));let he=.6-C*C-z*z-q*q;he<0?i=0:(he*=he,i=he*he*this.dot3(this.grad3[Ce],C,z,q));let we=.6-K*K-se*se-He*He;we<0?n=0:(we*=we,n=we*we*this.dot3(this.grad3[je],K,se,He));let ve=.6-Se*Se-pe*pe-O*O;return ve<0?u=0:(ve*=ve,u=ve*ve*this.dot3(this.grad3[qe],Se,pe,O)),32*(r+i+n+u)}noise4d(e,t,o,r){let i=this.grad4,n=this.simplex,u=this.perm,v=(Math.sqrt(5)-1)/4,f=(5-Math.sqrt(5))/20,p,S,M,g,m,E=(e+t+o+r)*v,D=Math.floor(e+E),T=Math.floor(t+E),U=Math.floor(o+E),_=Math.floor(r+E),w=(D+T+U+_)*f,R=D-w,A=T-w,N=U-w,y=_-w,k=e-R,b=t-A,C=o-N,z=r-y,q=k>b?32:0,K=k>C?16:0,se=b>C?8:0,He=k>z?4:0,Se=b>z?2:0,pe=C>z?1:0,O=q+K+se+He+Se+pe,Ee=n[O][0]>=3?1:0,ye=n[O][1]>=3?1:0,j=n[O][2]>=3?1:0,ot=n[O][3]>=3?1:0,Ce=n[O][0]>=2?1:0,je=n[O][1]>=2?1:0,qe=n[O][2]>=2?1:0,re=n[O][3]>=2?1:0,he=n[O][0]>=1?1:0,we=n[O][1]>=1?1:0,ve=n[O][2]>=1?1:0,jt=n[O][3]>=1?1:0,wt=k-Ee+f,De=b-ye+f,bt=C-j+f,be=z-ot+f,Fe=k-Ce+2*f,st=b-je+2*f,Ie=C-qe+2*f,F=z-re+2*f,rt=k-he+3*f,nt=b-we+3*f,ie=C-ve+3*f,Ye=z-jt+3*f,Pt=k-1+4*f,lt=b-1+4*f,de=C-1+4*f,Qe=z-1+4*f,Oe=D&255,Ke=T&255,Ze=U&255,Xe=_&255,Be=u[Oe+u[Ke+u[Ze+u[Xe]]]]%32,qt=u[Oe+Ee+u[Ke+ye+u[Ze+j+u[Xe+ot]]]]%32,Yt=u[Oe+Ce+u[Ke+je+u[Ze+qe+u[Xe+re]]]]%32,Qt=u[Oe+he+u[Ke+we+u[Ze+ve+u[Xe+jt]]]]%32,Kt=u[Oe+1+u[Ke+1+u[Ze+1+u[Xe+1]]]]%32,$e=.6-k*k-b*b-C*C-z*z;$e<0?p=0:($e*=$e,p=$e*$e*this.dot4(i[Be],k,b,C,z));let Je=.6-wt*wt-De*De-bt*bt-be*be;Je<0?S=0:(Je*=Je,S=Je*Je*this.dot4(i[qt],wt,De,bt,be));let Ve=.6-Fe*Fe-st*st-Ie*Ie-F*F;Ve<0?M=0:(Ve*=Ve,M=Ve*Ve*this.dot4(i[Yt],Fe,st,Ie,F));let ge=.6-rt*rt-nt*nt-ie*ie-Ye*Ye;ge<0?g=0:(ge*=ge,g=ge*ge*this.dot4(i[Qt],rt,nt,ie,Ye));let et=.6-Pt*Pt-lt*lt-de*de-Qe*Qe;return et<0?m=0:(et*=et,m=et*et*this.dot4(i[Kt],Pt,lt,de,Qe)),27*(p+S+M+g+m)}};var Gt=class l extends te{constructor(e,t,o,r,i,n,u){super(),this.width=o!==void 0?o:512,this.height=r!==void 0?r:512,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=new Map,this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=qa(),this.pdNoiseTexture=this.generateNoise(),this.gtaoRenderTarget=new fe(this.width,this.height,{type:ue}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new V({defines:Object.assign({},Bt.defines),uniforms:$.clone(Bt.uniforms),vertexShader:Bt.vertexShader,fragmentShader:Bt.fragmentShader,blending:Me,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new La,this.normalMaterial.blending=Me,this.pdMaterial=new V({defines:Object.assign({},Lt.defines),uniforms:$.clone(Lt.uniforms),vertexShader:Lt.vertexShader,fragmentShader:Lt.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new V({defines:Object.assign({},Vt.defines),uniforms:$.clone(Vt.uniforms),vertexShader:Vt.vertexShader,fragmentShader:Vt.fragmentShader,blending:Me}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new V({uniforms:$.clone(We.uniforms),vertexShader:We.vertexShader,fragmentShader:We.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:Fi,blendDst:Nt,blendEquation:zt,blendSrcAlpha:Hi,blendDstAlpha:Nt,blendEquationAlpha:zt}),this.blendMaterial=new V({uniforms:$.clone(fi.uniforms),vertexShader:fi.vertexShader,fragmentShader:fi.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:da,blendSrc:Fi,blendDst:Nt,blendEquation:zt,blendSrcAlpha:Hi,blendDstAlpha:Nt,blendEquationAlpha:zt}),this.fsQuad=new Re(null),this.originalClearColor=new Q,this.setGBuffer(i?i.depthTexture:void 0,i?i.normalTexture:void 0),n!==void 0&&this.updateGtaoMaterial(n),u!==void 0&&this.updatePdMaterial(u)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this.fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e!==void 0?(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1):(this.depthTexture=new za,this.depthTexture.format=Ea,this.depthTexture.type=Ta,this.normalRenderTarget=new fe(this.width,this.height,{minFilter:Ii,magFilter:Ii,type:ue,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);let o=this.normalTexture?1:0,r=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=o,this.gtaoMaterial.defines.DEPTH_SWIZZLING=r,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=o,this.pdMaterial.defines.DEPTH_SWIZZLING=r,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Yi(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,o){switch(this._renderGBuffer&&(this.overrideVisibility(),this.renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this.restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this.renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case l.OUTPUT.Off:break;case l.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=o.texture,this.copyMaterial.blending=Me,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=Me,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=Me,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=Me,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case l.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=o.texture,this.copyMaterial.blending=Me,this.renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}renderPass(e,t,o,r,i){e.getClearColor(this.originalClearColor);let n=e.getClearAlpha(),u=e.autoClear;e.setRenderTarget(o),e.autoClear=!1,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.fsQuad.material=t,this.fsQuad.render(e),e.autoClear=u,e.setClearColor(this.originalClearColor),e.setClearAlpha(n)}renderOverride(e,t,o,r,i){e.getClearColor(this.originalClearColor);let n=e.getClearAlpha(),u=e.autoClear;e.setRenderTarget(o),e.autoClear=!1,r=t.clearColor||r,i=t.clearAlpha||i,r!=null&&(e.setClearColor(r),e.setClearAlpha(i||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=u,e.setClearColor(this.originalClearColor),e.setClearAlpha(n)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(o){t.set(o,o.visible),(o.isPoints||o.isLine)&&(o.visible=!1)})}restoreVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(o){let r=t.get(o);o.visible=r}),t.clear()}generateNoise(e=64){let t=new hi,o=e*e*4,r=new Uint8Array(o);for(let n=0;n<e;n++)for(let u=0;u<e;u++){let v=n,f=u;r[(n*e+u)*4]=(t.noise(v,f)*.5+.5)*255,r[(n*e+u)*4+1]=(t.noise(v+e,f)*.5+.5)*255,r[(n*e+u)*4+2]=(t.noise(v,f+e)*.5+.5)*255,r[(n*e+u)*4+3]=(t.noise(v+e,f+e)*.5+.5)*255}let i=new ri(r,e,e,Sa,Ma);return i.wrapS=mt,i.wrapT=mt,i.needsUpdate=!0,i}};Gt.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Ya={name:"LuminosityHighPassShader",shaderID:"luminosityHighPass",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new Q(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var St=class l extends te{constructor(e,t,o,r){super(),this.strength=t!==void 0?t:1,this.radius=o,this.threshold=r,this.resolution=e!==void 0?new W(e.x,e.y):new W(256,256),this.clearColor=new Q(0,0,0),this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);this.renderTargetBright=new fe(i,n,{type:ue}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let S=0;S<this.nMips;S++){let M=new fe(i,n,{type:ue});M.texture.name="UnrealBloomPass.h"+S,M.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(M);let g=new fe(i,n,{type:ue});g.texture.name="UnrealBloomPass.v"+S,g.texture.generateMipmaps=!1,this.renderTargetsVertical.push(g),i=Math.round(i/2),n=Math.round(n/2)}let u=Ya;this.highPassUniforms=$.clone(u.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new V({uniforms:this.highPassUniforms,vertexShader:u.vertexShader,fragmentShader:u.fragmentShader}),this.separableBlurMaterials=[];let v=[3,5,7,9,11];i=Math.round(this.resolution.x/2),n=Math.round(this.resolution.y/2);for(let S=0;S<this.nMips;S++)this.separableBlurMaterials.push(this.getSeperableBlurMaterial(v[S])),this.separableBlurMaterials[S].uniforms.invSize.value=new W(1/i,1/n),i=Math.round(i/2),n=Math.round(n/2);this.compositeMaterial=this.getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let f=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=f,this.bloomTintColors=[new B(1,1,1),new B(1,1,1),new B(1,1,1),new B(1,1,1),new B(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors;let p=We;this.copyUniforms=$.clone(p.uniforms),this.blendMaterial=new V({uniforms:this.copyUniforms,vertexShader:p.vertexShader,fragmentShader:p.fragmentShader,blending:ii,depthTest:!1,depthWrite:!1,transparent:!0}),this.enabled=!0,this.needsSwap=!1,this._oldClearColor=new Q,this.oldClearAlpha=1,this.basic=new pt,this.fsQuad=new Re(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this.basic.dispose(),this.fsQuad.dispose()}setSize(e,t){let o=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(o,r);for(let i=0;i<this.nMips;i++)this.renderTargetsHorizontal[i].setSize(o,r),this.renderTargetsVertical[i].setSize(o,r),this.separableBlurMaterials[i].uniforms.invSize.value=new W(1/o,1/r),o=Math.round(o/2),r=Math.round(r/2)}render(e,t,o,r,i){e.getClearColor(this._oldClearColor),this.oldClearAlpha=e.getClearAlpha();let n=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),i&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this.fsQuad.material=this.basic,this.basic.map=o.texture,e.setRenderTarget(null),e.clear(),this.fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=o.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this.fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this.fsQuad.render(e);let u=this.renderTargetBright;for(let v=0;v<this.nMips;v++)this.fsQuad.material=this.separableBlurMaterials[v],this.separableBlurMaterials[v].uniforms.colorTexture.value=u.texture,this.separableBlurMaterials[v].uniforms.direction.value=l.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[v]),e.clear(),this.fsQuad.render(e),this.separableBlurMaterials[v].uniforms.colorTexture.value=this.renderTargetsHorizontal[v].texture,this.separableBlurMaterials[v].uniforms.direction.value=l.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[v]),e.clear(),this.fsQuad.render(e),u=this.renderTargetsVertical[v];this.fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this.fsQuad.render(e),this.fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,i&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(o),this.fsQuad.render(e)),e.setClearColor(this._oldClearColor,this.oldClearAlpha),e.autoClear=n}getSeperableBlurMaterial(e){let t=[];for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(e*e))/e);return new V({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new W(.5,.5)},direction:{value:new W(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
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
				}`})}};St.BlurDirectionX=new W(1,0);St.BlurDirectionY=new W(0,1);var Qa={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var di=class extends te{constructor(){super();let e=Qa;this.uniforms=$.clone(e.uniforms),this.material=new Va({name:e.name,uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader}),this.fsQuad=new Re(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,o){this.uniforms.tDiffuse.value=o.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Pa.getTransfer(this._outputColorSpace)===wa&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===ma?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===pa?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===va?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===ai?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===ga?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===xa&&(this.material.defines.NEUTRAL_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}};var oe=(l,e,t)=>new B(l,e,t),{clamp:Ne,lerp:Te,smoothstep:to}=ba,Ka=l=>(l=Ne(l,0,1),l*l*l*(l*(l*6-15)+10)),mi=l=>1-(1-Ne(l,0,1))**3,vi=`
vec3 gokRenk(vec3 d){ float y=max(d.y,0.); vec3 c=mix(vec3(.030,.085,.42),vec3(.0075,.019,.125),1.-exp(-y*7.5)); c=mix(c,vec3(.0014,.0026,.014),1.-exp(-y*3.));
  float g=max(dot(normalize(vec3(d.x,d.y*1.6,d.z)),normalize(vec3(.30,.05,-1.))),0.); return c+vec3(.22,.44,1.)*(pow(g,26.)*.55+pow(g,6.)*.13)*exp(-y*4.2); }`,Zi=`bool bozuk(vec3 c){ return any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u))); }
vec3 saglam(vec3 c,vec3 y){ return bozuk(c)?y:min(max(c,vec3(0.)),vec3(40.)); }
`,gi=_a;gi.fog_pars_vertex=`#ifdef USE_FOG
varying float vFogDepth; varying vec3 vYer;
#endif`;gi.fog_vertex=`#ifdef USE_FOG
vFogDepth=-mvPosition.z; { vec4 fw=vec4(transformed,1.);
#ifdef USE_INSTANCING
fw=instanceMatrix*fw;
#endif
vYer=(modelMatrix*fw).xyz; }
#endif`;gi.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor; varying float vFogDepth; varying vec3 vYer; uniform float fogDensity;
`+Zi+vi+`
#endif`;gi.fog_fragment=`#ifdef USE_FOG
{ float u=1.-exp(-pow(max(vFogDepth*fogDensity,0.),1.7)); u*=mix(1.,.6,smoothstep(4.,60.,vYer.y)); gl_FragColor.rgb=mix(gl_FragColor.rgb,gokRenk(normalize(vYer-cameraPosition))*.92,u); gl_FragColor.rgb=saglam(gl_FragColor.rgb,vec3(.02,.05,.28)); }
#endif`;var ke=(l,e)=>{let t=Math.sin(l*127.1+e*311.7)*43758.5453;return t-Math.floor(t)},io=(l,e)=>{let t=Math.floor(l),o=Math.floor(e),r=l-t,i=e-o,n=r*r*(3-2*r),u=i*i*(3-2*i);return Te(Te(ke(t,o),ke(t+1,o),n),Te(ke(t,o+1),ke(t+1,o+1),n),u)},Ki=(l,e)=>{let t=.55,o=0,r=1;for(let i=0;i<5;i++)o+=t*(1-Math.abs(io(l*r+7.3*i,e*r-3.1*i)*2-1)),r*=2.05,t*=.46;return o},me=oe(62,0,-160),ao=50,Wt=.92,go=(l,e)=>{let t=Math.hypot(l-me.x,e-me.z),o=Math.max(0,1-t/40);return t>40?0:ao*o**1.32*(.86+.2*Ki(l*.07,e*.07))+o*(Ki(l*.16,e*.16)-.7)*5},oo=(l,e)=>Math.hypot(l/1.12,(Math.min(e,-55)+55)/1.2),Za=(l,e)=>{let t=to(oo(l,e)-90,-4,74),o=Ki(l*.021,e*.021);return Math.max(-7+t*(6+74*Math.max(0,o-.42)**1.15+6*io(l*.09,e*.09)),go(l,e)-2.2*(1-t))},Xa={value:0};function Et(l,{kat:e=.3,guc:t=.5,kes:o=null,sicak:r=null,ic:i=.32,ozel:n=""}={}){return l.onBeforeCompile=u=>{u.uniforms.uKes=o||{value:1e4},u.uniforms.uSicak=r||{value:0},u.vertexShader=u.vertexShader.replace("#include <common>",`#include <common>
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
        #include <opaque_fragment>`)},l.customProgramCacheKey=()=>"pla"+e+t+i+n.length+!!o,l}var $a=l=>{let e=new Na({depthPacking:ya,side:2});return e.onBeforeCompile=t=>{t.uniforms.uKes=l,t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
varying float vGy;`).replace("#include <project_vertex>",`#include <project_vertex>
vGy=(modelMatrix*vec4(transformed,1.)).y;`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
varying float vGy; uniform float uKes;`).replace("void main() {",`void main() {
if(vGy>uKes) discard;`)},e},Ja=`
  float ph=vYer.y/${Wt.toFixed(2)}, w=fwidth(ph), a=clamp(1.25-w*1.35,0.,1.), f=fract(ph), yat=sqrt(max(1e-4,1.-nW.y*nW.y)); vec3 yon=normalize(vec3(nW.x,0.,nW.z)+1e-5);
  float eg=yat/max(nW.y,.08), kk=clamp(eg*.62,.16,1.), q=clamp(f/kk,0.,1.)*1.5708; vec3 nB=f<kk?normalize(yon*cos(q)+vec3(0.,sin(q)+.06,0.)):vec3(0.,1.,0.);
  nW=normalize(mix(nW,nB,a*.86)); float no=floor(ph)*${Wt.toFixed(2)}, dal=sin(vYer.x*.07)*1.4+sin(vYer.z*.09+1.)*1.4;
  vec3 r=mix(vec3(.007,.014,.085),vec3(.018,.050,.60),step(3.,no+dal*.3)); r=mix(r,vec3(.17,.36,.92),step(17.,no+dal)); r=mix(r,vec3(.86,.90,1.),step(26.,no+dal));
  diffuseColor.rgb=r*(1.-a*.52*(1.-smoothstep(0.,.20,f))); `;function xo(l){let e=new Wa,t=l.split(" ");for(let o=0;o<t.length;){let r=t[o++],i=()=>+t[o++];r==="M"?e.moveTo(i(),i()):r==="L"?e.lineTo(i(),i()):r==="Q"?e.quadraticCurveTo(i(),i(),i(),i()):r==="C"?e.bezierCurveTo(i(),i(),i(),i(),i(),i()):r==="Z"&&e.currentPath.closePath()}return e.toShapes(!1)}var yt=(l,e,t,o,r,i)=>{let n=new gt(o,r,i);return n.translate(l+o/2,e+r/2,t+i/2),n},pi=24,Qi=1.5;function Mo(l){let e=l.attributes.position,t=l.attributes.normal;l.computeBoundingBox();let{min:o,max:r}=l.boundingBox,i=(r.z-o.z)*1e-4;for(let n=0;n<e.count;n+=3)for(let[u,v]of[[r.z,1],[o.z,-1]])if([0,1,2].every(f=>Math.abs(e.getZ(n+f)-u)<i)){let[f,p,S,M,g,m]=[0,1,2].flatMap(T=>[e.getX(n+T),e.getY(n+T)]),E=((S-f)*(m-p)-(g-f)*(M-p))*v,D=Math.max(Math.hypot(S-f,M-p),Math.hypot(g-S,m-M),Math.hypot(f-g,p-m));for(let T=0;T<3;T++)t.setXYZ(n+T,0,0,v),E<D*D*.002&&e.setXYZ(n+T,f,p,u)}}function eo(l,e,t,o){let r=[...e],i=[],n=0,u=0,v=0;r.forEach((w,R)=>{let[A,N]=l.g[w];i.push([n,N]);let y=N.match(/-?\d+(\.\d+)?/g).map(Number).filter((k,b)=>!(b%2));R||(u=Math.min(...y)),R===r.length-1&&(v=n+Math.max(...y)),n+=A*1.03});let f=pi/(v-u),p=l.buyuk*f,S=[];for(let[w,R]of i)for(let A of xo(R)){let N=new Li(A,{depth:Qi/f,bevelEnabled:!0,bevelThickness:.09/f,bevelSize:.07/f,bevelOffset:-.07/f,bevelSegments:2,curveSegments:7});Mo(N),N.translate(w-u,0,0),S.push(N);let y=new Ba(A,7).toNonIndexed();y.translate(w-u,0,(Qi-.02)/f),S.push(y)}let M=Tt(S);M.scale(f,f,f),M.translate(-pi/2,t,-Qi/2);let g=7.4,m=.27,E=p*(o?1.13:.95),D=pi-.2,T=-D/2,U=-g,_=[yt(T,t,U,D,E,m),yt(T,t,U,m,E,g),yt(-T-m,t,U,m,E,g),yt(T,t,-m-.1,D,E,m),yt(T,t,U,D,m,g)];for(let w=1;w<5;w++)_.push(yt(T+D/5*w-m/2,t,U,m,E,g));return{harf:M,govde:Tt(_),H:p,ust:t+p*(e.includes("\u0130")?1.235:1)}}function To(){let l=new oi,e=new Mt({color:"#c99a3c",metalness:1,roughness:.27}),t=new Mt({color:"#b9c0cc",metalness:1,roughness:.32}),o=new Mt({color:"#0c1022",metalness:.2,roughness:.42}),r=new it({color:"#0b1130",roughness:.3,clearcoat:.8,clearcoatRoughness:.15}),i=(p,S,M=0,g=0,m=0)=>{let E=new I(p,S);return E.position.set(M,g,m),l.add(E),E};i(new Ia([[.13,0],[.2,0],[.62,.62],[.86,.74],[.86,.9]].map(p=>new W(...p)),40),e),i(new Ft(1.02,1.02,.55,6),e,0,1.16),i(new gt(3.1,1.7,2.4),o,.35,2.25),i(new Ft(.27,.27,1.1,20),t,0,3.5);for(let p=0;p<9;p++)i(new Ft(1.32,1.32,.2,40),t,0,4.05+p*.42);i(new Ft(.72,.72,4,24),t,0,5.7),i(new gt(4.6,5.2,1.5),r,0,6.3,-2.1),i(new gt(4.6,1.3,4),r,0,8.6,-.8);let n=new I(new gt(260,.34,.34),t);n.position.set(0,7.2,-3.4),l.add(n);let u=n.clone();u.position.y=5,l.add(u);let v=new I(new ni(.17,16,10),new pt({color:new Q(9,3.4,.9),fog:!1}));v.position.y=-.06,l.add(v);let f=new Gi("#ffd3a3",0,40,1.7);return f.position.set(0,-.1,1.6),l.add(f),l.traverse(p=>{p.isMesh&&p!==v&&p!==n&&p!==u&&(p.castShadow=!0)}),{g:l,kor:v,isik:f,ray:[n,u]}}var so="varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }";function So(l){let e=new si,t=(i,n,u,v,f,p)=>{let S=new I(new xt(i,n),new pt({color:new Q(...p),side:2}));S.position.set(u,v,f),S.lookAt(0,0,0),e.add(S)};e.add(new I(new ni(50,24,16),new V({side:1,vertexShader:so,fragmentShader:vi+"varying vec3 v; void main(){ vec3 d=normalize(v); gl_FragColor=vec4(gokRenk(d)*1.25+(d.y<0.?vec3(.0,.004,.03):vec3(0.)),1.); }"}))),t(16,22,-26,20,16,[9,10,12]),t(30,5,4,32,6,[6,7,9]),t(5,26,30,10,-8,[1.2,2.6,9]),t(40,2.2,0,3,34,[1.2,1.6,3]);let o=new Aa(l),r=o.fromScene(e,.02).texture;return o.dispose(),r}var Eo={uniforms:{tDiffuse:{value:null}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:Zi+"uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ vec3 c=texture2D(tDiffuse,vUv).rgb; if(bozuk(c)){ vec3 y=vec3(0.); float n=0.; ivec2 b=textureSize(tDiffuse,0)-1,p=ivec2(gl_FragCoord.xy); for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++){ vec3 k=texelFetch(tDiffuse,clamp(p+ivec2(i,j),ivec2(0),b),0).rgb; if(!bozuk(k)){ y+=k; n+=1.; } } c=n>0.?y/n:vec3(.02,.05,.28); } gl_FragColor=vec4(saglam(c,vec3(.02,.05,.28)),1.); }"},yo={uniforms:{tDiffuse:{value:null},t:{value:0},oran:{value:1}},vertexShader:"varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",fragmentShader:`uniform sampler2D tDiffuse; uniform float t,oran; varying vec2 vUv; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
  void main(){ vec2 c=vUv-.5, e=c*vec2(min(oran,1.6)*.8,1.); float r2=dot(e,e); vec2 k=c*r2*.0035; vec3 q=vec3(texture2D(tDiffuse,vUv-k).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv+k).b);
    float l=dot(q,vec3(.2126,.7152,.0722)); q=mix(vec3(l),q,1.1); q=mix(q,q*q*(3.-2.*q),.34); q+=vec3(-.004,.004,.022)*(1.-l)*(1.-l); q*=1.-.42*smoothstep(.12,.75,r2); q+=(h(vUv*917.+fract(t))-.5)*.016; gl_FragColor=vec4(q,1.); }`},ze=()=>new Promise(l=>setTimeout(l));async function tr(l,{font:e,urun:t,ikili:o,foto:r,sakin:i=!1,ustBosluk:n=()=>78,bitince:u=()=>{},basladi:v=()=>{},poster:f=null,cek:p=0,once:S=null}){let M=matchMedia("(pointer:coarse)").matches||innerWidth<760,g=new ka({canvas:l,antialias:!1,powerPreference:"high-performance"});g.toneMapping=ai,g.toneMappingExposure=1.05,g.shadowMap.enabled=!0,g.shadowMap.type=ha;let m=new si,E=new Ht(34,1,.5,620);m.fog=new Ha(1850568,.005),m.environment=So(g),m.environmentIntensity=.42;let D=new I(new ni(560,32,20),new V({side:1,depthWrite:!1,vertexShader:so,fragmentShader:vi+"varying vec3 v; void main(){ gl_FragColor=vec4(gokRenk(normalize(v)),1.); }"}));D.renderOrder=-1,D.frustumCulled=!1,m.add(D);let T=new Wi("#f3f6ff",3.5);T.castShadow=!0,T.shadow.mapSize.setScalar(M?1024:2048),T.shadow.bias=-4e-4,T.shadow.normalBias=.06,T.shadow.radius=5,m.add(T,T.target);let U=new Wi("#4d84ff",3.2);U.position.set(60,26,-90),m.add(U);let _=a=>(a.castShadow=a.receiveShadow=!0,a);await ze();let w=(a,s,d,c,h,x,P)=>{let H=new xt(a,s,h,x);H.rotateX(-Math.PI/2),H.translate(d,0,c);let ae=H.attributes.position;for(let G=0;G<ae.count;G++)ae.setY(G,P(ae.getX(G),ae.getZ(G)));return H.computeVertexNormals(),H},R=w(430,405,0,-142.5,M?200:320,M?190:304,Za);{let a=R.attributes.position;for(let s=0;s<a.count;s++)Math.hypot(a.getX(s)-me.x,a.getZ(s)-me.z)<36&&a.setY(s,-9)}await ze();let A={value:ao*.1},N={value:.7},y=w(82,82,me.x,me.z,M?90:140,M?90:140,Za);m.add(_(new I(R,Et(new Mt({roughness:.46}),{ozel:Ja}))));let k=_(new I(y,Et(new Mt({roughness:.44,side:2}),{ozel:Ja,kes:A,sicak:N})));m.add(k),k.customDepthMaterial=$a(A),y.computeBoundingBox();let b=y.boundingBox.max.y,C=4*Wt,z=C,q=0,K=0,se=y.clone(),He=new Float32Array(se.attributes.position.count);{let a=se.attributes.position;for(let s=0;s<a.count;s++)He[s]=a.getY(s),a.setY(s,0)}se.setAttribute("yk",new vt(He,1));let Se=new I(se,new V({uniforms:{uKes:A,uUc:{value:oe(0,0,0)}},vertexShader:"attribute float yk; varying float vk; varying vec3 vW; void main(){ vk=yk; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:"uniform float uKes; uniform vec3 uUc; varying float vk; varying vec3 vW; void main(){ if(vk<uKes) discard; vec2 g=abs(fract(vW.xz/1.6)-.5); float cizgi=max(smoothstep(.36,.44,max(g.x,g.y)),1.-smoothstep(1.2,2.6,vk-uKes)), y=exp(-distance(vW.xz,uUc.xz)*.32); vec3 c=mix(vec3(.012,.03,.2),vec3(.16,.34,.95),cizgi); gl_FragColor=vec4(c*(.5+y)+vec3(3.4,1.2,.3)*cizgi*y*y,1.); }"}));m.add(Se),await ze();let pe=M,O=0,Ee=!1,ye=M?512:1024,j=new It(new xt(520,520),{textureWidth:ye,textureHeight:ye,clipBias:.02,multisample:M?0:4,shader:{name:"su",uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},t:{value:0},sis:{value:.005}},vertexShader:"uniform mat4 textureMatrix; varying vec4 vU; varying vec3 vW; void main(){ vU=textureMatrix*vec4(position,1.); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }",fragmentShader:Zi+vi+`uniform sampler2D tDiffuse; uniform float t,sis; varying vec4 vU; varying vec3 vW;
      float hh(vec2 p){ p=fract(p*vec2(123.34,345.45)); p+=dot(p,p+34.345); return fract(p.x*p.y); }
      float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
      float dalga(vec2 p){ return n2(p*.11+vec2(t*.05,t*.03))*1.2+n2(p*vec2(.24,.40)-vec2(t*.06,-t*.05))*.42+n2(p*vec2(.62,1.05)+vec2(-t*.10,t*.09))*.10; }
      void main(){ vec3 v=cameraPosition-vW; float d=length(v); v/=d; float e=.12+d*.004, b=dalga(vW.xz); vec2 g=vec2(dalga(vW.xz+vec2(e,0.))-b,dalga(vW.xz+vec2(0.,e))-b)/e; float az=1./(1.+d*.012); vec3 n=normalize(vec3(-g.x*.17*az,1.,-g.y*.17*az));
        vec2 u=vU.xy/vU.w+n.xz*vec2(.030,.085); vec3 y=vec3(0.); float tp=0.; for(int i=-4;i<=4;i++){ float k=exp(-float(i*i)*.11); y+=saglam(texture2D(tDiffuse,clamp(u+vec2(0.,float(i)*.0030),.001,.999)).rgb,vec3(.01,.03,.16))*k; tp+=k; } y/=tp; y=mix(vec3(dot(y,vec3(.2126,.7152,.0722)))*vec3(.45,.62,1.25),y,.72)*.82;
        float fr=mix(.16,1.,pow(1.-clamp(dot(v,n),0.,1.),3.2)); vec3 c=mix(vec3(.004,.010,.062),y,fr); vec3 L=normalize(vec3(-.55,.62,.5)); c+=vec3(.6,.75,1.)*pow(max(dot(reflect(-L,n),v),0.),240.)*1.6;
        float s=1.-exp(-pow(d*sis,1.7)); gl_FragColor=vec4(saglam(mix(c,gokRenk(normalize(-v))*.92,s),vec3(.01,.03,.16)),1.); }`}});j.rotation.x=-Math.PI/2,j.position.set(0,0,-100);let ot=j.onBeforeRender;j.onBeforeRender=(a,s,d)=>{if(s.overrideMaterial||pe&&O%2&&Ee)return;Ee=!0;let c=d.projectionMatrix.elements;c[8]*=-1,ot.call(j,a,s,d),c[8]*=-1},m.add(j),await ze();let Ce={value:0},je={value:1},qe={value:.18},re=eo(e,"BASALIM",.5,!1),he=eo(e,"F\u0130KR\u0130N\u0130",.5+re.H+.16,!0),we=he.ust,ve={roughness:.42,clearcoat:M?0:.25,clearcoatRoughness:.4,side:2},jt=Et(new it({color:"#f3f6ff",...ve}),{kat:.15,guc:.5,ic:.84,kes:Ce,sicak:je}),wt=Et(new it({color:"#1530ff",...ve}),{kat:.15,guc:.45,kes:Ce,sicak:qe}),De=new oi;De.add(_(new I(Tt([re.harf,he.harf]),jt)),_(new I(Tt([re.govde,he.govde]),wt))),m.add(De),De.children.forEach(a=>{a.customDepthMaterial=$a(Ce)});let bt=new it({color:"#070c26",roughness:.5,metalness:.25,clearcoat:M?0:.5,clearcoatRoughness:.35}),be=(a,s,d,c)=>{let h=new Oa,x=1.6,P=d/2,H=c/2;h.moveTo(-P+x,-H),h.lineTo(P-x,-H),h.quadraticCurveTo(P,-H,P,-H+x),h.lineTo(P,H-x),h.quadraticCurveTo(P,H,P-x,H),h.lineTo(-P+x,H),h.quadraticCurveTo(-P,H,-P,H-x),h.lineTo(-P,-H+x),h.quadraticCurveTo(-P,-H,-P+x,-H);let ae=new Li(h,{depth:.5,bevelEnabled:!0,bevelSize:.12,bevelThickness:.12,bevelSegments:2,curveSegments:8});ae.rotateX(-Math.PI/2);let G=_(new I(ae,bt));G.position.set(a,-.12,s),m.add(G)};be(0,-3,31,17),await ze();let Fe={};for(let a of t){let s=new kt,d=(h,x,P)=>new h(o,a.y[x],P),c=(h,x)=>new vt(h,3,x);s.setAttribute("position",c(d(Int16Array,0,a.n*3),!0)),s.setAttribute("normal",c(d(Int8Array,1,a.n*3),!0)),s.setAttribute("color",c(Float32Array.from(d(Uint8Array,2,a.n*3),h=>(h/255)**2))),s.setAttribute("prm",c(d(Uint8Array,3,a.n*3),!0)),s.setIndex(new vt(d(a.n>65535?Uint32Array:Uint16Array,4,a.t),1)),Fe[a.ad]={g:s,s:a.s}}let st=Et(new it({vertexColors:!0,roughness:1,metalness:1,clearcoat:M?0:.15,clearcoatRoughness:.4,defines:{STANDARD:"",PHYSICAL:"",PRM:""}}),{kat:.13,guc:.42}),Ie=(a,s,d,c,h)=>{let x=_(new I(Fe[a].g,st));x.scale.setScalar(Fe[a].s*c),x.position.set(s,.5,d),x.rotation.y=h,m.add(x)},F=oe(-80,0,-4);Ie("taki",F.x-25,F.z-5,.066,.3),Ie("kalemlik",F.x-1.5,F.z+6,.08,.1),Ie("bebek",F.x+13,F.z-10,.074,.04),Ie("organizer",F.x+27,F.z+1,.072,-.2),be(F.x-25,F.z-5,23,11),be(F.x-1.5,F.z+6,19,11),be(F.x+13,F.z-10,23,8),be(F.x+27,F.z+1,18,12);let rt=[],nt=.5+re.H+.45;{let a=t.filter(s=>/^kalem\d/.test(s.ad));a.forEach((s,d)=>{let c=_(new I(Fe[s.ad].g,st)),h=s.ad==="kalem11"?d-1:d;c.scale.setScalar(s.s*pi/240),c.position.set(0,nt,-4.4),c.visible=!1,De.add(c),rt.push({m:c,t:3.5+h*7%a.length/a.length*.8})})}await ze();let ie=oe(-15,0,-92),Ye=[{h:oe(0,12.5,-1.5),W:27.5,H:26.5,yaw:-9,pit:3.2,dW:25.5,dH:27},{h:oe(F.x+2,9.6,F.z-2),W:66,H:26,yaw:9,pit:7,dW:20,dH:24,dh:oe(F.x-1.5,7.6,F.z+4)},{h:oe(ie.x,7.6,ie.z),W:25,H:21,yaw:24,pit:9,dW:21,dH:20},{h:oe(me.x,29,me.z),W:78,H:72,yaw:-17,pit:4,dW:52,dH:76}],Pt=[.5,.385,.93,.5],lt=[.675,.545,.6,.81],de=Math.PI/180,Qe=(a,s,d,c,h)=>{let x=Math.tan(s*de/2);return Math.max((h?a.dH:a.H)/(2*x*c[3]),(h?a.dW:a.W)/(2*x*d*c[2]))},Oe=(a,s,d=oe(0,0,0))=>d.set(Math.sin(a)*Math.cos(s),Math.sin(s),Math.cos(a)*Math.cos(s)),Ke=[[34,2,lt,!1],[46,.47,Pt,!0]].flatMap(([a,s,d,c])=>Ye.map(h=>{let x=new Ht(a,s,.5,600),P=c&&h.dh||h.h;return x.setViewOffset(s,1,(.5-d[0])*s,.5-d[1],s,1),x.position.copy(Oe(h.yaw*de,h.pit*de).multiplyScalar(Qe(h,a,s,d,c)).add(P)),x.lookAt(P),x.updateMatrixWorld(),{c:x,dk:c}})),Ze=(a,s)=>Ke.some(({c:d,dk:c})=>{let h=oe(a,2,s).project(d);return h.z<1&&h.y>-1.25&&h.y<(c?-.18:.02)&&Math.abs(h.x)<1.05&&(c||h.x<-.12||h.y<-.72)});await ze();let Xe=r.map(ja),Be=new oi,qt=Et(new it({color:"#f3f6ff",roughness:.45,clearcoat:M?0:.2}),{kat:.13,guc:.4}),Yt=new Q(1.95,1.55,1.16);{let a=ji({foto:r});Be.add(_(new I(a.parca[0].geo,qt))),a.sus.children.filter(s=>s.isPointLight).forEach(s=>a.sus.remove(s)),a.sus.children.forEach(s=>{s.material.color=Yt}),Be.add(a.sus),Be.scale.setScalar(.125),Be.position.set(ie.x,.5,ie.z),m.add(Be),be(ie.x,ie.z,25,25)}let Qt=new Gi("#ffb566",190,60,1.8);Qt.position.set(ie.x+6,8,ie.z+16),m.add(Qt);let Kt=M?7:13,$e=ji({foto:[]}).parca[0].geo,Je=Tt([0,1,2,3].map(a=>{let s=new xt(100,97.4);return s.translate(0,59.5,55.4),s.rotateY(a*Math.PI/2),s})),Ve=[],ge=[],et=(a,s)=>!Ze(a,s)&&oo(a,s)<82&&Math.hypot(a-me.x,s-me.z)>44&&Math.hypot(a-ie.x,s-ie.z)>21&&!(a>-27&&a<21&&s>-22)&&!(Math.abs(a-F.x-2)<34&&s>-32)&&ge.every(([d,c])=>Math.hypot(d-a,c-s)>9);for(let a=0;ge.length<Kt*5&&a<9e3;a++){let s=Te(-82,84,ke(a,3.7)),d=Te(-150,-8,ke(a,9.1));et(s,d)&&ge.push([s,d])}let Rt=new Vi($e,qt,ge.length),xi=Xe.map(a=>{let s=new Vi(Je,new pt({map:a,color:Yt}),Kt);return s.frustumCulled=!1,s.count=0,s});Rt.castShadow=!M,Rt.frustumCulled=!1,ge.forEach(([a,s],d)=>{let c=xi[d%5];Ve.push({x:a,z:s,olc:.021+.013*ke(a,s),don:ke(s,a)*6.3,f:ke(a,s+2)*6.3,m:c,j:c.count++})}),m.add(Rt,...xi);let ct=new Ca,Xi=a=>{Ve.forEach((s,d)=>{ct.position.set(s.x,-.25+Math.sin(a*.8+s.f)*.16,s.z),ct.rotation.set(Math.sin(a*.6+s.f)*.03,s.don+a*.04,Math.cos(a*.7+s.f)*.03),ct.scale.setScalar(s.olc),ct.updateMatrix(),Rt.setMatrixAt(d,ct.matrix),s.m.setMatrixAt(s.j,ct.matrix)}),Rt.instanceMatrix.needsUpdate=!0,xi.forEach(s=>s.instanceMatrix.needsUpdate=!0)};Xi(0),await ze();let xe=To();m.add(xe.g);let $i=(a,s,d,c,h)=>{let x=new kt;x.setAttribute("position",new vt(s,3)),x.setAttribute("r",new vt(new Float32Array(a*3).map(Math.random),3));let P=new Fa(x,new V({transparent:!0,depthWrite:!1,blending:ii,uniforms:{t:Xa,...d},vertexShader:"attribute vec3 r; uniform float t; varying float a; "+c,fragmentShader:"varying float a; "+h}));return P.frustumCulled=!1,m.add(P),P},Ji=M?500:1300,ea=90,Mi={value:1},Ti={value:1},Si={value:1},ro=$i(Ji,Float32Array.from({length:Ji*3},(a,s)=>s%3===1?Math.random()*46:s%3?Te(-170,40,Math.random()):Te(-75,85,Math.random())),{b:Mi},"uniform float b; void main(){ vec3 p=position; p.y=mod(p.y+t*(.25+r.x*.5),46.); p.x+=sin(t*.3+r.y*6.3)*1.6; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; float d=-m.z; gl_PointSize=min(b*(.05+r.z*.09)/d,b*.012); a=(.35+.65*r.y)*smoothstep(3.,12.,d)*exp(-d*.012)*(.6+.4*sin(t*1.3+r.x*30.)); }","void main(){ gl_FragColor=vec4(vec3(.55,.75,1.3)*a*smoothstep(.5,.05,length(gl_PointCoord-.5))*.55,1.); }"),ta=$i(ea,new Float32Array(ea*3),{b:Mi,o:Ti,g:Si},"uniform float b,o; void main(){ float f=fract(t*(.7+r.x)+r.y*7.), an=r.z*6.283; vec3 p=vec3(cos(an),0.,sin(an))*f*(1.+r.x*2.6)*o; p.y=(f*(1.6+r.y*2.)-f*f*4.6)*o; vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=max(1.5,b*.07*o*(1.-f)/-m.z); a=1.-f; }","uniform float g; void main(){ gl_FragColor=vec4(vec3(5.,1.9,.5)*a*g*smoothstep(.5,.1,length(gl_PointCoord-.5)),1.); }");await ze();let ne=new ci(g,new fe(4,4,{type:ue,samples:M?2:4}));ne.addPass(new ui(m,E));let le=M?null:new Gt(m,E,4,4);if(le){le.updateGtaoMaterial({radius:1.5,distanceExponent:1.4,thickness:2,scale:1.25,samples:12,distanceFallOff:1}),le.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:7,radiusExponent:1.4,rings:2,samples:16}),le.blendIntensity=.85;let a=le.render.bind(le);le.render=(...s)=>{let d=[k,Se,D,ro,ta,xe.g].map(c=>[c,c.visible]);d.forEach(([c])=>{c.visible=!1}),a(...s),d.forEach(([c,h])=>{c.visible=h})},ne.addPass(le)}ne.addPass(new at(Eo));let Zt=new St(new W(256,256),.42,.62,1),no=Zt.setSize.bind(Zt);Zt.setSize=(a,s)=>no(pe?a/2:a,pe?s/2:s),ne.addPass(Zt),ne.addPass(new di);let Xt=new at(yo);ne.addPass(Xt);let Ct=6,ia=(a,s,d)=>{let c=a/s<1.12,h=c?46:34,x=c?(d+6)/s:Math.max((d+18)/s,.125),P=c?.635:.955;return{dik:c,fov:h,alan:[c?.5:.675,(x+P)/2,c?.93:.6,P-x]}},ut=1,aa=0,oa=0,Dt=!1,ce=1,Y=1,_t=!1,$t=lt,_e=p||Math.min(devicePixelRatio||1,M?1.6:2,Math.max(.75,Math.sqrt(44e5/Math.max(1,l.clientWidth*l.clientHeight)))),ft=[],sa=0,ht=!0,Z=0,Jt=0,ra=0,na=0,Ei=0,yi=0,la=null,wi=!1,bi=0,Pi=0,Ri=0,tt=0,L=Ct,ei=3.5,Ut=oe(0,0,0),Ue=oe(0,0,0),ca=()=>{let a=$t[0]*ce,s=$t[1]*Y,d=Y/2/Math.tan((_t?46:34)*de/2),c=oa;if(f&&ut<1){let h=ia(f[0],f[1],f[2]),x=Math.max(ce/f[0],Y/f[1]),P=f[0]*x,H=f[1]*x,ae=Ka(ut),G=(ti,Ni)=>ti+(Ni-ti)*ae;aa||=Qe(Ye[0],h.fov,f[0]/f[1],h.alan,h.dik),a=G(h.alan[0]*P+(ce-P)*f[3],a),s=G(h.alan[1]*H+(Y-H)/2,s),d=G(H/2/Math.tan(h.fov*de/2),d),c=G(aa,c)}if(E.fov=2*Math.atan(Y/2/d)/de,ft[0]&&(ft[0].u=c),m.fog.density=j.material.uniforms.sis.value=.005*Math.min(1,52/c),E.setViewOffset(ce,Y,ce/2-a,Y/2-s,ce,Y),le){let h=le.gtaoMaterial.uniforms;h.cameraProjectionMatrix.value.copy(E.projectionMatrix),h.cameraProjectionMatrixInverse.value.copy(E.projectionMatrixInverse),le.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(E.projectionMatrixInverse)}},Ci=()=>{ce=l.clientWidth||1,Y=l.clientHeight||1,{dik:_t,alan:$t}=ia(ce,Y,n()),E.aspect=ce/Y,g.setPixelRatio(_e),g.setSize(ce,Y,!1),ne.setPixelRatio(_e),ne.setSize(ce,Y),Mi.value=Y*_e,Xt.uniforms.oran.value=ce/Y,ft=Ye.map(a=>({h:_t&&a.dh||a.h,u:Qe(a,_t?46:34,E.aspect,$t,_t),yaw:a.yaw*de,pit:a.pit*de})),oa=ft[0].u,ca(),ht||dt(0)};function dt(a){O++,g.shadowMap.autoUpdate=!1,g.shadowMap.needsUpdate=!pe||O%2===1||ht,L+=a,Xa.value=j.material.uniforms.t.value=Xt.uniforms.t.value=L;let s=(X,Pe,Ge)=>X+(Pe-X)*(1-Math.exp(-a*Ge));i||(Z=s(Z,Jt,7),Ei=s(Ei,ra,3.2),yi=s(yi,na,3.2));let d=Ne(L/ei,0,1),c=d<1,h=(we+.1)*d**.86;Ce.value=c?h:1e4,je.value=c?1:0,qe.value=c?.18:0;for(let X of rt){let Pe=Ne((L-X.t)/.62,0,1);X.m.visible=Pe>0,X.m.position.y=nt+(1-mi(Pe))*17}!wi&&!Dt&&L>4.9&&(wi=!0,u());{let X=Z>2.72?b:Te(C,b*.5,to(Z,2.08,2.72)),Pe=b/3.4*a;z=i?X:z+Ne(X-z,-Pe*1.6,Pe);let Ge=z>b-.05;K=i?+Ge:s(K,+Ge,1.8),q+=a*(Math.abs(X-z)>.05?6.5:1.3),A.value=Ge?b+1:Math.floor(z/Wt)*Wt,N.value=.7*(1-K)}if(Z<1.35&&L<ei+1.5){let X=Math.sin(L*9.5)*11.6;xe.g.scale.setScalar(1),xe.g.position.set(X*(c?1:1-mi((L-ei)*3)*.6),h+.04+mi((L-ei)/1.4)*34,.1),xe.isik.intensity=c?62+Math.sin(L*40)*9:0,Ti.value=1,Si.value=c?1:0}else{xe.g.scale.setScalar(2.1);let X=q,Pe=Math.min(A.value,b),Ge=Math.max(.6,25*(1-Math.min(1,Pe/b)**.72))*(1-K);xe.g.position.set(me.x+Math.cos(X)*Ge,Pe+.1+K*5,me.z+Math.sin(X)*Ge),xe.isik.intensity=58*(1-K*.8),xe.ray.forEach(fo=>{fo.visible=Z>2.12}),Ti.value=2.4,Si.value=1-K}ta.position.copy(xe.g.position),Se.position.y=A.value,Se.material.uniforms.uUc.value.copy(xe.g.position),Be.rotation.y=.5+Math.sin(L*.16)*.35+(Z-2)*.9,Xi(L),ut<1&&!Dt&&L>Ct+.7&&(ut=Math.min(1,ut+a/2.4),ca());let x=Math.min(2,Math.floor(Z)),P=Ka(Z-x),H=ft[x],ae=ft[x+1],G=Z<1?1-mi(L/4.6):0;Ue.lerpVectors(H.h,ae.h,P);let ti=Te(H.yaw,ae.yaw,P)+Ei*.085+(i?0:Math.sin(L*.13)*.012)+G*.55,Ni=Ne(Te(H.pit,ae.pit,P)+Math.sin(P*Math.PI)*.05-yi*.035+G*.1,.02,1);Oe(ti,Ni,Ut).multiplyScalar(Te(H.u,ae.u,P)*(1-G*.42)).add(Ue),Ut.y=Math.max(1.6,Ut.y-G*5),E.position.copy(Ut),E.lookAt(Ue.x,Ue.y-G*4.5,Ue.z),D.position.copy(Ut);let ki=x===2&&P>.4?62:34,Le=T.shadow.camera;Le.right!==ki&&(Le.left=Le.bottom=-ki,Le.right=Le.top=ki,Le.near=10,Le.far=260,Le.updateProjectionMatrix()),T.target.position.set(Ue.x,6,Ue.z),T.position.set(Ue.x-62,74,Ue.z+58),le&&(le.enabled=!c&&tt<2&&Z<2.6),ne.render(a),ht&&!Dt&&(ht=!1,v())}let wo=_e,ua=M?.85:.62,Di=()=>{tt++,pe=!0,tt===1&&(_e=Math.max(ua,_e*.86)),tt===2&&(T.shadow.mapSize.x>1024&&(T.shadow.mapSize.setScalar(1024),T.shadow.map?.dispose(),T.shadow.map=null),j.getRenderTarget().setSize(512,512)),tt>2&&(_e=Math.max(ua,_e*.8)),Ci()},lo=0,fa=1,At=[],_i=99;function co(a){let s=(a-bi)/1e3;if(bi=a,s>.002&&s<.1&&(At.push(s),At.length===40&&(At.sort((c,h)=>c-h),_i=Math.min(_i,At[8]),At=[],fa=Math.max(1,Math.floor(1/_i/58)))),Ui+=s,++lo%fa)return;let d=Ui;if(Ui=0,dt(Ne(d,.001,.05)),d<.25&&L>Ct+.6&&(Pi+=d,++Ri===24)){let c=Pi/Ri;Pi=Ri=0,sa=1/c,c>1/46?(++Ai>1||c>1/30)&&(Ai=0,tt<6&&Di()):Ai=0}}let Ui=0,Ai=0;f&&!i&&(ut=0),Ci();{let a=new si,s=new xt(1,1),d=async(c,h)=>{g.setRenderTarget(c);let x=g.compileAsync(h,E);g.setRenderTarget(null),await x};a.fog=m.fog;for(let c of ne.passes)for(let h of Object.values(c).flat())h?.isMaterial&&c!==ne.passes.at(-1)&&a.add(new I(s,h));await d(ne.readBuffer,m),await d(ne.readBuffer,a),await d(null,new I(s,Xt.material))}if(!i&&!p){let a=g.getContext(),s=new Uint8Array(4),d=()=>{let c=performance.now();for(let h=0;h<3;h++)dt(0);return a.bindFramebuffer(a.FRAMEBUFFER,null),a.readPixels(0,0,1,1,a.RGBA,a.UNSIGNED_BYTE,s),(performance.now()-c)/3};Dt=!0,d();for(let c=0,h=d();h>13&&c<5;c++,h=d())Di(),h>40&&Di(),await new Promise(x=>setTimeout(x));L=Ct,O=0,z=C,Dt=!1,ht=!0}S&&await S(),new ResizeObserver(()=>{(l.clientWidth!==ce||l.clientHeight!==Y)&&Ci()}).observe(l);let zi=a=>{if(i){a&&ht&&dt(0);return}la!==a&&(la=a,bi=performance.now(),g.setAnimationLoop(a?co:null))};zi(!0);let uo=()=>{let a=new Ra().setFromObject(De),s=oe(0,0,0),d=[9,9,-9,-9];for(let c=0;c<8;c++){s.set(c&1?a.max.x:a.min.x,c&2?a.max.y:a.min.y,c&4?a.max.z:a.min.z).project(E);let h=(s.x+1)/2,x=(1-s.y)/2;d[0]=Math.min(d[0],h),d[1]=Math.min(d[1],x),d[2]=Math.max(d[2],h),d[3]=Math.max(d[3],x)}return d.map(c=>+c.toFixed(3))};return{ac:zi,an:()=>{zi(!1),L=Ct,z=C;for(let a=0;a<3;a++)dt(0)},imlec:(a,s)=>{ra=a,na=s},git:a=>{let s=Ne(a,0,3);i?s!==Z&&(Jt=Z=s,dt(0)):Jt=s},sicra:a=>{Jt=Z=Ne(a,0,3)},durum:()=>({kademe:tt,olcu:+_e.toFixed(2),fps:Math.round(sa),ilerleme:+Z.toFixed(2),t:+L.toFixed(1),bitti:wi,sinir:uo()})}}export{tr as dunyaKur};
