// ============================================================
//  SUBSURFACE SCATTERING: licht dat ín het materiaal dringt
//  Blaadjes, gras, vlaggen en huid laten een deel van de zon door.
//  Kijk je tegen de zon in, dan gloeien ze op. Schaduw telt mee.
//  0 = uit, 1 = normaal, hoger = sterker
// ============================================================

const DOORSCHIJN = { blad: 1, gras: 1, huid: 1, vlag: 1 };
let sssAan = true; try { sssAan = localStorage.getItem("maptest-sss") !== "uit"; } catch (e) {}

// tint = kleur van het licht dat erdoor komt, eigen = hoeveel licht er ook door de eigen schaduw komt, masker = waar het geldt
function doorschijn(s, { tint, sterk, eigen = 0, rond = .3, masker = "1." }) {
  if (!sssAan) return; const g = v => v.map(x => x.toFixed(3)).join(",");
  s.fragmentShader = s.fragmentShader.replace("#include <lights_physical_pars_fragment>", `#include <lights_physical_pars_fragment>
    void RE_Direct_Door( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
      RE_Direct_Physical( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
      vec3 licht=directLight.color;
      #if NUM_DIR_LIGHTS > 0
        licht=mix(licht,directionalLights[0].color,${eigen.toFixed(2)});
      #endif
      float nl=dot(geometryNormal,directLight.direction);
      float door=pow(saturate(dot(geometryViewDir,-normalize(directLight.direction+geometryNormal*.3))),4.);      // recht door het blad heen, naar je oog
      float om=saturate((nl+.6)/1.6)-saturate(nl);                                                                     // licht dat om de ronding heen kruipt
      reflectedLight.directDiffuse+=licht*RECIPROCAL_PI*material.diffuseColor*vec3(${g(tint)})*(door*1.9+om*${rond.toFixed(2)})*${sterk.toFixed(2)}*(${masker});
    }
    #undef RE_Direct
    #define RE_Direct RE_Direct_Door`);
}
