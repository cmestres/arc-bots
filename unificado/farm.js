// Rotas calculadas de farm, Build 1. Cada compra contém nível, id, rank, pontos e ouro de maestria.
(function (factory) {
    const api=factory();
    if(typeof module==='object' && module.exports) module.exports=api;
    else globalThis.ARCCompletoFarm=api;
})(function(){
    'use strict';
    const planos={"lutador":{"1":[[2,"vt_l_soco",1,1,0],
[5,"vt_l_pisao",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_l_rajada",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_l_quebra",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt_l_salto",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"vt_l_gancho",1,1,0],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[29,"vt_l_soco",2,2,0],
[30,"vt_l_grito",1,1,0],
[31,"l_furia",1,1,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"vt_l_chamas",1,1,0],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt_l_onda",1,1,0],
[49,"vt_l_onda",2,2,0],
[51,"l_furia",2,2,0],
[53,"vt_l_gancho",2,2,0],
[55,"vt_l_furia",1,1,0],
[58,"vt_l_soco",3,4,0],
[60,"vt_l_rajada",2,2,0],
[62,"vt_l_quebra",2,2,0],
[64,"vt_l_furia",2,2,0],
[65,"vt_l_meteoro",1,1,0],
[66,"u_olhos_lince",1,1,150],
[67,"u_olhos_lince",2,1,250],
[69,"u_olhos_lince",3,2,400],
[70,"u_toque_brasgor",1,1,150],
[71,"u_toque_brasgor",2,1,250],
[73,"u_toque_brasgor",3,2,400],
[74,"u_faro_raro",1,1,150],
[75,"u_ima_butim",1,1,150],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[83,"vt_l_meteoro",2,2,0],
[84,"a_barreira",1,1,150],
[85,"a_barreira",2,1,250],
[89,"vt_l_meteoro",3,4,0],
[93,"l_furia",3,4,0],
[97,"vt_l_onda",3,4,0],
[99,"a_barreira",3,2,400],
[100,"l_pele",1,1,0]],"2":[[2,"vt2_l_dragao",1,1,0],
[3,"vt_l_soco",1,1,0],
[5,"vt_l_pisao",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_l_pilares",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_l_brasas",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_l_gancho",1,1,0],
[28,"vt_l_rajada",1,1,0],
[29,"vt_l_quebra",1,1,0],
[30,"vt2_l_vulcao",1,1,0],
[31,"l2_furia",1,1,0],
[32,"l_furia",1,1,0],
[33,"a_poder_arcano",1,1,150],
[34,"a_poder_arcano",2,1,250],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt2_l_massacre",1,1,0],
[48,"vt_l_onda",1,1,0],
[50,"vt2_l_dragao",2,2,0],
[52,"l2_furia",2,2,0],
[54,"vt_l_soco",2,2,0],
[56,"vt2_l_brasas",2,2,0],
[58,"l_furia",2,2,0],
[60,"vt2_l_cataclismo",1,1,0],
[61,"vt2_l_cataclismo",2,2,0],
[63,"vt2_l_massacre",2,2,0],
[65,"vt_l_meteoro",1,1,0],
[66,"vt2_l_pilares",2,2,0],
[68,"vt_l_meteoro",2,2,0],
[72,"l2_furia",3,4,0],
[73,"a_barreira",1,1,150],
[74,"a_barreira",2,1,250],
[78,"vt2_l_dragao",3,4,0],
[82,"l_furia",3,4,0],
[86,"vt_l_soco",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[90,"u_olhos_lince",3,2,400],
[91,"u_toque_brasgor",1,1,150],
[92,"u_toque_brasgor",2,1,250],
[94,"u_toque_brasgor",3,2,400],
[95,"u_faro_raro",1,1,150],
[96,"u_ima_butim",1,1,150],
[97,"u_ima_butim",2,1,250],
[102,"u_lenda_cacada",1,5,2000],
[106,"vt2_l_brasas",3,4,0],
[110,"vt2_l_cataclismo",3,4,0],
[114,"vt2_l_massacre",3,4,0],
[116,"vt2_l_vulcao",2,2,0],
[117,"l2_pele",1,1,0],
[121,"vt2_l_pilares",3,4,0],
[125,"vt_l_meteoro",3,4,0],
[133,"l2_furia",4,8,0],
[135,"a_barreira",3,2,400],
[143,"vt2_l_dragao",4,8,0],
[151,"l_furia",4,8,0],
[159,"vt_l_soco",4,8,0],
[167,"vt2_l_brasas",4,8,0],
[175,"vt2_l_cataclismo",4,8,0],
[183,"vt2_l_massacre",4,8,0],
[187,"vt2_l_vulcao",3,4,0],
[188,"l_pele",1,1,0],
[190,"l2_pele",2,2,0],
[198,"vt2_l_pilares",4,8,0],
[200,"l_pele",2,2,0]],"3":[[2,"vt3_l_jab",1,1,0],
[3,"vt2_l_dragao",1,1,0],
[4,"vt_l_soco",1,1,0],
[5,"vt_l_pisao",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_l_gancho",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_l_tempestade",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_l_brasas",1,1,0],
[29,"vt2_l_pilares",1,1,0],
[30,"vt3_l_pulso",1,1,0],
[31,"l3_furia",1,1,0],
[32,"l2_furia",1,1,0],
[33,"l_furia",1,1,0],
[35,"a_poder_arcano",1,1,150],
[35,"a_poder_arcano",2,1,250],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt3_l_relampago",1,1,0],
[50,"vt3_l_jab",2,2,0],
[52,"l3_furia",2,2,0],
[54,"l2_furia",2,2,0],
[56,"l_furia",2,2,0],
[58,"vt3_l_tempestade",2,2,0],
[60,"vt3_l_ceus",1,1,0],
[61,"vt3_l_ceus",2,2,0],
[63,"vt3_l_relampago",2,2,0],
[67,"vt3_l_jab",3,4,0],
[71,"l3_furia",3,4,0],
[73,"vt2_l_dragao",2,2,0],
[75,"vt3_l_gancho",2,2,0],
[77,"vt_l_soco",2,2,0],
[81,"l2_furia",3,4,0],
[82,"a_barreira",1,1,150],
[83,"a_barreira",2,1,250],
[87,"l_furia",3,4,0],
[88,"l3_pele",1,1,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[92,"u_olhos_lince",3,2,400],
[93,"u_toque_brasgor",1,1,150],
[94,"u_toque_brasgor",2,1,250],
[96,"u_toque_brasgor",3,2,400],
[97,"u_faro_raro",1,1,150],
[98,"u_ima_butim",1,1,150],
[99,"u_ima_butim",2,1,250],
[104,"u_lenda_cacada",1,5,2000],
[108,"vt3_l_tempestade",3,4,0],
[112,"vt3_l_ceus",3,4,0],
[116,"vt3_l_relampago",3,4,0],
[124,"l3_furia",4,8,0],
[126,"vt3_l_pulso",2,2,0],
[134,"vt3_l_jab",4,8,0],
[138,"vt2_l_dragao",3,4,0],
[139,"l2_pele",1,1,0],
[143,"vt3_l_gancho",3,4,0],
[151,"l2_furia",4,8,0],
[153,"a_barreira",3,2,400],
[157,"vt_l_soco",3,4,0],
[159,"l3_pele",2,2,0],
[167,"l_furia",4,8,0],
[175,"vt3_l_tempestade",4,8,0],
[183,"vt3_l_ceus",4,8,0],
[191,"vt3_l_relampago",4,8,0],
[195,"vt3_l_pulso",3,4,0],
[203,"vt2_l_dragao",4,8,0],
[204,"l_pele",1,1,0],
[206,"l2_pele",2,2,0],
[214,"vt3_l_gancho",4,8,0],
[222,"vt_l_soco",4,8,0],
[226,"l3_pele",3,4,0],
[227,"l3_braco",1,1,0],
[235,"vt3_l_pulso",4,8,0],
[237,"l_pele",2,2,0],
[238,"l2_braco",1,1,0],
[242,"l2_pele",3,4,0],
[243,"l_braco",1,1,0],
[251,"l3_pele",4,8,0],
[253,"l3_braco",2,2,0],
[257,"l_pele",3,4,0],
[259,"l2_braco",2,2,0],
[267,"l2_pele",4,8,0],
[269,"l_braco",2,2,0],
[273,"l3_braco",3,4,0],
[281,"l_pele",4,8,0],
[285,"l2_braco",3,4,0],
[289,"l_braco",3,4,0],
[297,"l3_braco",4,8,0],
[299,"u_ima_butim",3,2,400]]},"arqueira":{"1":[[2,"vt_a_perfura",1,1,0],
[5,"vt_a_leque",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_a_veneno",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_a_chuva",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt_a_salto",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"vt_a_glacial",1,1,0],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"a_olho_aguia",1,1,0],
[30,"vt_a_foco",1,1,0],
[31,"vt_a_leque",2,2,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"vt_a_trovao",1,1,0],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt_a_tempestade",1,1,0],
[49,"a_olho_aguia",2,2,0],
[51,"vt_a_trovao",2,2,0],
[53,"vt_a_perfura",2,2,0],
[55,"vt_a_lanca",1,1,0],
[58,"vt_a_leque",3,4,0],
[60,"vt_a_lanca",2,2,0],
[62,"vt_a_tempestade",2,2,0],
[64,"vt_a_salto",2,2,0],
[65,"vt_a_fenix",1,1,0],
[66,"u_olhos_lince",1,1,150],
[67,"u_olhos_lince",2,1,250],
[69,"u_olhos_lince",3,2,400],
[70,"u_toque_brasgor",1,1,150],
[71,"u_toque_brasgor",2,1,250],
[73,"u_toque_brasgor",3,2,400],
[74,"u_faro_raro",1,1,150],
[75,"u_ima_butim",1,1,150],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[83,"vt_a_fenix",2,2,0],
[84,"a_barreira",1,1,150],
[85,"a_barreira",2,1,250],
[89,"a_olho_aguia",3,4,0],
[93,"vt_a_trovao",3,4,0],
[97,"vt_a_perfura",3,4,0],
[99,"vt_a_foco",2,2,0],
[100,"a_couro",1,1,0]],"2":[[2,"vt2_a_rajada",1,1,0],
[3,"vt_a_perfura",1,1,0],
[5,"vt_a_leque",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_a_espinhos",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_a_glacial",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_a_salto",1,1,0],
[28,"vt_a_veneno",1,1,0],
[29,"a2_falcao",1,1,0],
[30,"vt2_a_vento",1,1,0],
[31,"a_olho_aguia",1,1,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"a_poder_arcano",3,2,400],
[37,"a_poder_arcano",4,2,600],
[40,"a_poder_arcano",5,3,900],
[45,"a_tempestade",1,5,2000],
[46,"vt2_a_falcao",1,1,0],
[47,"vt_a_trovao",1,1,0],
[49,"a2_falcao",2,2,0],
[51,"vt_a_leque",2,2,0],
[53,"a_olho_aguia",2,2,0],
[55,"vt2_a_rajada",2,2,0],
[57,"vt2_a_glacial",2,2,0],
[59,"vt2_a_espinhos",2,2,0],
[60,"vt2_a_cometa",1,1,0],
[62,"vt2_a_cometa",2,2,0],
[64,"vt_a_trovao",2,2,0],
[66,"vt2_a_falcao",2,2,0],
[70,"a2_falcao",3,4,0],
[71,"a_barreira",1,1,150],
[72,"a_barreira",2,1,250],
[76,"a_olho_aguia",3,4,0],
[80,"vt_a_leque",3,4,0],
[84,"vt2_a_rajada",3,4,0],
[88,"vt2_a_glacial",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[92,"u_olhos_lince",3,2,400],
[93,"u_toque_brasgor",1,1,150],
[94,"u_toque_brasgor",2,1,250],
[96,"u_toque_brasgor",3,2,400],
[97,"u_faro_raro",1,1,150],
[98,"u_ima_butim",1,1,150],
[99,"u_ima_butim",2,1,250],
[104,"u_lenda_cacada",1,5,2000],
[108,"vt2_a_espinhos",3,4,0],
[112,"vt2_a_cometa",3,4,0],
[114,"vt2_a_vento",2,2,0],
[118,"vt_a_trovao",3,4,0],
[122,"vt2_a_falcao",3,4,0],
[123,"a2_couro",1,1,0],
[131,"a2_falcao",4,8,0],
[133,"a_barreira",3,2,400],
[141,"a_olho_aguia",4,8,0],
[149,"vt_a_leque",4,8,0],
[157,"vt2_a_rajada",4,8,0],
[165,"vt2_a_glacial",4,8,0],
[173,"vt2_a_espinhos",4,8,0],
[181,"vt2_a_cometa",4,8,0],
[185,"vt2_a_vento",3,4,0],
[193,"vt_a_trovao",4,8,0],
[194,"a_couro",1,1,0],
[196,"a2_couro",2,2,0],
[197,"a2_mira",1,1,0],
[198,"a_mira",1,1,0],
[200,"a_couro",2,2,0]],"3":[[2,"vt3_a_seiva",1,1,0],
[3,"vt2_a_rajada",1,1,0],
[4,"vt_a_perfura",1,1,0],
[5,"vt_a_leque",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_a_raizes",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_a_espinhos",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_a_glacial",1,1,0],
[29,"vt2_a_espinhos",1,1,0],
[30,"vt3_a_selva",1,1,0],
[31,"a3_instinto",1,1,0],
[32,"a2_falcao",1,1,0],
[33,"a_olho_aguia",1,1,0],
[34,"a_poder_arcano",1,1,150],
[35,"a_poder_arcano",2,1,250],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt3_a_enxame",1,1,0],
[50,"a3_instinto",2,2,0],
[52,"a2_falcao",2,2,0],
[54,"vt3_a_seiva",2,2,0],
[56,"a_olho_aguia",2,2,0],
[58,"vt3_a_espinhos",2,2,0],
[60,"vt3_a_natureza",1,1,0],
[61,"vt3_a_raizes",2,2,0],
[63,"vt3_a_natureza",2,2,0],
[67,"a3_instinto",3,4,0],
[69,"vt3_a_enxame",2,2,0],
[71,"vt_a_leque",2,2,0],
[73,"vt2_a_rajada",2,2,0],
[77,"a2_falcao",3,4,0],
[81,"vt3_a_seiva",3,4,0],
[82,"a_barreira",1,1,150],
[83,"a_barreira",2,1,250],
[87,"a_olho_aguia",3,4,0],
[88,"a3_casca",1,1,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[92,"u_olhos_lince",3,2,400],
[93,"u_toque_brasgor",1,1,150],
[94,"u_toque_brasgor",2,1,250],
[96,"u_toque_brasgor",3,2,400],
[97,"u_faro_raro",1,1,150],
[98,"u_ima_butim",1,1,150],
[99,"u_ima_butim",2,1,250],
[104,"u_lenda_cacada",1,5,2000],
[108,"vt3_a_espinhos",3,4,0],
[112,"vt3_a_raizes",3,4,0],
[116,"vt3_a_natureza",3,4,0],
[124,"a3_instinto",4,8,0],
[126,"vt3_a_selva",2,2,0],
[130,"vt3_a_enxame",3,4,0],
[131,"a2_couro",1,1,0],
[139,"a2_falcao",4,8,0],
[143,"vt_a_leque",3,4,0],
[147,"vt2_a_rajada",3,4,0],
[149,"a_barreira",3,2,400],
[157,"vt3_a_seiva",4,8,0],
[165,"a_olho_aguia",4,8,0],
[167,"a3_casca",2,2,0],
[175,"vt3_a_espinhos",4,8,0],
[183,"vt3_a_raizes",4,8,0],
[191,"vt3_a_natureza",4,8,0],
[195,"vt3_a_selva",3,4,0],
[203,"vt3_a_enxame",4,8,0],
[204,"a_couro",1,1,0],
[206,"a2_couro",2,2,0],
[214,"vt_a_leque",4,8,0],
[222,"vt2_a_rajada",4,8,0],
[223,"a3_mira",1,1,0],
[227,"a3_casca",3,4,0],
[228,"a2_mira",1,1,0],
[236,"vt3_a_selva",4,8,0],
[237,"a_mira",1,1,0],
[239,"a_couro",2,2,0],
[243,"a2_couro",3,4,0],
[245,"a3_mira",2,2,0],
[253,"a3_casca",4,8,0],
[255,"a2_mira",2,2,0],
[257,"a_mira",2,2,0],
[261,"a_couro",3,4,0],
[269,"a2_couro",4,8,0],
[273,"a3_mira",3,4,0],
[277,"a2_mira",3,4,0],
[281,"a_mira",3,4,0],
[289,"a_couro",4,8,0],
[297,"a3_mira",4,8,0],
[299,"u_ima_butim",3,2,400]]},"heroifoice":{"1":[[2,"vt_f_ceifa",1,1,0],
[5,"vt_f_gancho",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_f_colheita",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_f_turbilhao",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt_f_marca",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"vt_f_costas",1,1,0],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"f_sede",1,1,0],
[30,"vt_f_pacto",1,1,0],
[31,"vt_f_ceifa",2,2,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"vt_f_sangria",1,1,0],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt_f_espectro",1,1,0],
[49,"vt_f_espectro",2,2,0],
[51,"f_sede",2,2,0],
[53,"vt_f_costas",2,2,0],
[55,"vt_f_necropole",1,1,0],
[56,"vt_f_necropole",2,2,0],
[58,"vt_f_turbilhao",2,2,0],
[60,"vt_f_marca",2,2,0],
[64,"vt_f_ceifa",3,4,0],
[65,"vt_f_execucao",1,1,0],
[66,"u_olhos_lince",1,1,150],
[67,"u_olhos_lince",2,1,250],
[69,"u_olhos_lince",3,2,400],
[70,"u_toque_brasgor",1,1,150],
[71,"u_toque_brasgor",2,1,250],
[73,"u_toque_brasgor",3,2,400],
[74,"u_faro_raro",1,1,150],
[75,"u_ima_butim",1,1,150],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[83,"vt_f_execucao",2,2,0],
[84,"a_barreira",1,1,150],
[85,"a_barreira",2,1,250],
[89,"vt_f_execucao",3,4,0],
[93,"f_sede",3,4,0],
[97,"vt_f_espectro",3,4,0],
[99,"vt_f_pacto",2,2,0],
[100,"f_couraca",1,1,0]],"2":[[2,"vt2_f_rasgo",1,1,0],
[3,"vt_f_ceifa",1,1,0],
[5,"vt_f_gancho",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_f_abismo",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_f_cadaver",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_f_costas",1,1,0],
[28,"vt_f_turbilhao",1,1,0],
[29,"vt_f_marca",1,1,0],
[30,"vt2_f_ritual",1,1,0],
[31,"f2_sede",1,1,0],
[32,"f_sede",1,1,0],
[33,"a_poder_arcano",1,1,150],
[34,"a_poder_arcano",2,1,250],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt2_f_furia",1,1,0],
[48,"vt_f_espectro",1,1,0],
[50,"f2_sede",2,2,0],
[52,"vt2_f_rasgo",2,2,0],
[54,"f_sede",2,2,0],
[56,"vt2_f_cadaver",2,2,0],
[58,"vt2_f_furia",2,2,0],
[60,"vt2_f_juizo",1,1,0],
[61,"vt2_f_juizo",2,2,0],
[63,"vt_f_ceifa",2,2,0],
[65,"vt_f_execucao",1,1,0],
[66,"vt_f_execucao",2,2,0],
[68,"vt2_f_abismo",2,2,0],
[72,"f2_sede",3,4,0],
[73,"a_barreira",1,1,150],
[74,"a_barreira",2,1,250],
[78,"f_sede",3,4,0],
[82,"vt2_f_rasgo",3,4,0],
[86,"vt2_f_juizo",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[90,"u_olhos_lince",3,2,400],
[91,"u_toque_brasgor",1,1,150],
[92,"u_toque_brasgor",2,1,250],
[94,"u_toque_brasgor",3,2,400],
[95,"u_faro_raro",1,1,150],
[96,"u_ima_butim",1,1,150],
[97,"u_ima_butim",2,1,250],
[102,"u_lenda_cacada",1,5,2000],
[106,"vt2_f_cadaver",3,4,0],
[110,"vt2_f_furia",3,4,0],
[112,"vt2_f_ritual",2,2,0],
[116,"vt_f_ceifa",3,4,0],
[120,"vt_f_execucao",3,4,0],
[124,"vt2_f_abismo",3,4,0],
[125,"f2_couraca",1,1,0],
[133,"f2_sede",4,8,0],
[135,"a_barreira",3,2,400],
[143,"f_sede",4,8,0],
[151,"vt2_f_rasgo",4,8,0],
[159,"vt2_f_juizo",4,8,0],
[167,"vt2_f_cadaver",4,8,0],
[175,"vt2_f_furia",4,8,0],
[179,"vt2_f_ritual",3,4,0],
[187,"vt_f_ceifa",4,8,0],
[195,"vt_f_execucao",4,8,0],
[196,"f_couraca",1,1,0],
[198,"f2_couraca",2,2,0],
[199,"f2_gume",1,1,0],
[200,"f_gume",1,1,0]],"3":[[2,"vt3_f_vazio",1,1,0],
[3,"vt2_f_rasgo",1,1,0],
[4,"vt_f_ceifa",1,1,0],
[5,"vt_f_gancho",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_f_grilhoes",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_f_garras",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_f_cadaver",1,1,0],
[29,"vt2_f_abismo",1,1,0],
[30,"vt3_f_manto",1,1,0],
[31,"f3_sede",1,1,0],
[32,"f2_sede",1,1,0],
[33,"f_sede",1,1,0],
[34,"a_poder_arcano",1,1,150],
[35,"a_poder_arcano",2,1,250],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt3_f_danca",1,1,0],
[49,"vt2_f_furia",1,1,0],
[51,"f3_sede",2,2,0],
[53,"f2_sede",2,2,0],
[55,"vt3_f_vazio",2,2,0],
[57,"f_sede",2,2,0],
[59,"vt3_f_garras",2,2,0],
[60,"vt3_f_eclipse",1,1,0],
[61,"vt2_f_juizo",1,1,0],
[63,"vt3_f_eclipse",2,2,0],
[65,"vt3_f_danca",2,2,0],
[69,"f3_sede",3,4,0],
[71,"vt3_f_grilhoes",2,2,0],
[73,"vt2_f_rasgo",2,2,0],
[75,"vt2_f_juizo",2,2,0],
[79,"f2_sede",3,4,0],
[80,"a_barreira",1,1,150],
[81,"a_barreira",2,1,250],
[85,"f_sede",3,4,0],
[89,"vt3_f_vazio",3,4,0],
[90,"u_olhos_lince",1,1,150],
[91,"u_olhos_lince",2,1,250],
[93,"u_olhos_lince",3,2,400],
[94,"u_toque_brasgor",1,1,150],
[95,"u_toque_brasgor",2,1,250],
[97,"u_toque_brasgor",3,2,400],
[98,"u_faro_raro",1,1,150],
[99,"u_ima_butim",1,1,150],
[100,"u_ima_butim",2,1,250],
[105,"u_lenda_cacada",1,5,2000],
[106,"f3_couraca",1,1,0],
[110,"vt3_f_eclipse",3,4,0],
[114,"vt3_f_garras",3,4,0],
[118,"vt3_f_danca",3,4,0],
[126,"f3_sede",4,8,0],
[128,"vt3_f_manto",2,2,0],
[132,"vt3_f_grilhoes",3,4,0],
[136,"vt2_f_rasgo",3,4,0],
[137,"f2_couraca",1,1,0],
[145,"f2_sede",4,8,0],
[149,"vt2_f_juizo",3,4,0],
[151,"a_barreira",3,2,400],
[159,"f_sede",4,8,0],
[167,"vt3_f_vazio",4,8,0],
[169,"f3_couraca",2,2,0],
[177,"vt3_f_eclipse",4,8,0],
[185,"vt3_f_garras",4,8,0],
[193,"vt3_f_danca",4,8,0],
[197,"vt3_f_manto",3,4,0],
[205,"vt3_f_grilhoes",4,8,0],
[213,"vt2_f_rasgo",4,8,0],
[214,"f_couraca",1,1,0],
[216,"f2_couraca",2,2,0],
[224,"vt2_f_juizo",4,8,0],
[225,"f3_gume",1,1,0],
[229,"f3_couraca",3,4,0],
[230,"f2_gume",1,1,0],
[238,"vt3_f_manto",4,8,0],
[239,"f_gume",1,1,0],
[241,"f_couraca",2,2,0],
[245,"f2_couraca",3,4,0],
[247,"f3_gume",2,2,0],
[255,"f3_couraca",4,8,0],
[257,"f2_gume",2,2,0],
[259,"f_gume",2,2,0],
[263,"f_couraca",3,4,0],
[271,"f2_couraca",4,8,0],
[275,"f3_gume",3,4,0],
[279,"f2_gume",3,4,0],
[283,"f_gume",3,4,0],
[291,"f_couraca",4,8,0],
[299,"f3_gume",4,8,0]]},"cavaleiro":{"1":[[2,"vt_corte",1,1,0],
[5,"vt_estocada",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_tormenta",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_lua",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt_anel",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"vt_prisao",1,1,0],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"a_poder_arcano",1,1,150],
[29,"a_poder_arcano",2,1,250],
[30,"vt_egide",1,1,0],
[32,"vt_tormenta",2,2,0],
[34,"vt_corte",2,2,0],
[35,"vt_juizo",1,1,0],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt_ciclone",1,1,0],
[50,"vt_ciclone",2,2,0],
[52,"vt_estocada",2,2,0],
[54,"vt_juizo",2,2,0],
[55,"vt_cortes",1,1,0],
[57,"vt_cortes",2,2,0],
[59,"vt_prisao",2,2,0],
[60,"a_barreira",1,1,150],
[61,"a_barreira",2,1,250],
[65,"vt_orbita",1,1,0],
[65,"vt_orbita",2,2,0],
[66,"u_olhos_lince",1,1,150],
[66,"u_olhos_lince",2,1,250],
[68,"u_olhos_lince",3,2,400],
[69,"u_toque_brasgor",1,1,150],
[70,"u_toque_brasgor",2,1,250],
[72,"u_toque_brasgor",3,2,400],
[73,"u_faro_raro",1,1,150],
[74,"u_ima_butim",1,1,150],
[75,"vt_iai",1,1,0],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[83,"vt_iai",2,2,0],
[87,"vt_tormenta",3,4,0],
[91,"vt_ciclone",3,4,0],
[95,"vt_corte",3,4,0],
[99,"vt_orbita",3,4,0],
[100,"c_pele_ferro",1,1,0]],"2":[[2,"vt2_c_ruptura",1,1,0],
[3,"vt_corte",1,1,0],
[5,"vt_estocada",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_c_vendaval",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_c_martelo",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_tormenta",1,1,0],
[28,"vt_prisao",1,1,0],
[29,"c2_ira",1,1,0],
[30,"vt2_c_bastiao",1,1,0],
[31,"a_poder_arcano",1,1,150],
[32,"a_poder_arcano",2,1,250],
[34,"c2_ira",2,2,0],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt2_c_espectral",1,1,0],
[48,"vt_ciclone",1,1,0],
[50,"vt2_c_espectral",2,2,0],
[52,"vt2_c_ruptura",2,2,0],
[54,"vt2_c_vendaval",2,2,0],
[56,"vt_tormenta",2,2,0],
[58,"vt2_c_martelo",2,2,0],
[60,"vt2_c_cataclismo",1,1,0],
[61,"vt2_c_cataclismo",2,2,0],
[65,"c2_ira",3,4,0],
[67,"vt_ciclone",2,2,0],
[68,"a_barreira",1,1,150],
[69,"a_barreira",2,1,250],
[73,"vt2_c_espectral",3,4,0],
[77,"vt2_c_ruptura",3,4,0],
[81,"vt2_c_vendaval",3,4,0],
[85,"vt2_c_cataclismo",3,4,0],
[89,"vt_tormenta",3,4,0],
[90,"u_olhos_lince",1,1,150],
[91,"u_olhos_lince",2,1,250],
[93,"u_olhos_lince",3,2,400],
[94,"u_toque_brasgor",1,1,150],
[95,"u_toque_brasgor",2,1,250],
[97,"u_toque_brasgor",3,2,400],
[98,"u_faro_raro",1,1,150],
[99,"u_ima_butim",1,1,150],
[100,"u_ima_butim",2,1,250],
[105,"u_lenda_cacada",1,5,2000],
[107,"vt2_c_bastiao",2,2,0],
[108,"c2_armadura",1,1,0],
[116,"c2_ira",4,8,0],
[120,"vt2_c_martelo",3,4,0],
[124,"vt_ciclone",3,4,0],
[126,"a_barreira",3,2,400],
[134,"vt2_c_espectral",4,8,0],
[142,"vt2_c_ruptura",4,8,0],
[150,"vt2_c_vendaval",4,8,0],
[158,"vt2_c_cataclismo",4,8,0],
[162,"vt2_c_bastiao",3,4,0],
[170,"vt_tormenta",4,8,0],
[171,"c_pele_ferro",1,1,0],
[173,"c2_armadura",2,2,0],
[181,"vt2_c_martelo",4,8,0],
[189,"vt_ciclone",4,8,0],
[190,"c2_fe",1,1,0],
[198,"vt2_c_bastiao",4,8,0],
[199,"c_fe_sagrada",1,1,0]],"3":[[2,"vt3_c_escudo",1,1,0],
[3,"vt2_c_ruptura",1,1,0],
[4,"vt_corte",1,1,0],
[5,"vt_estocada",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_c_inverno",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_c_muralha",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_c_vendaval",1,1,0],
[29,"vt_tormenta",1,1,0],
[30,"vt3_c_egide",1,1,0],
[31,"vt2_c_martelo",1,1,0],
[32,"c3_ira",1,1,0],
[33,"c2_ira",1,1,0],
[34,"a_poder_arcano",1,1,150],
[35,"a_poder_arcano",2,1,250],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt3_c_avalanche",1,1,0],
[49,"vt2_c_espectral",1,1,0],
[51,"c3_ira",2,2,0],
[53,"c2_ira",2,2,0],
[55,"vt3_c_escudo",2,2,0],
[57,"vt3_c_inverno",2,2,0],
[59,"vt3_c_avalanche",2,2,0],
[60,"vt3_c_juizo",1,1,0],
[62,"vt3_c_juizo",2,2,0],
[66,"c3_ira",3,4,0],
[68,"vt3_c_muralha",2,2,0],
[70,"vt2_c_espectral",2,2,0],
[74,"c2_ira",3,4,0],
[76,"vt2_c_ruptura",2,2,0],
[77,"a_barreira",1,1,150],
[78,"a_barreira",2,1,250],
[82,"vt3_c_escudo",3,4,0],
[86,"vt3_c_inverno",3,4,0],
[87,"c3_escudo",1,1,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[91,"u_olhos_lince",3,2,400],
[92,"u_toque_brasgor",1,1,150],
[93,"u_toque_brasgor",2,1,250],
[95,"u_toque_brasgor",3,2,400],
[96,"u_faro_raro",1,1,150],
[97,"u_ima_butim",1,1,150],
[98,"u_ima_butim",2,1,250],
[103,"u_lenda_cacada",1,5,2000],
[107,"vt3_c_juizo",3,4,0],
[111,"vt3_c_avalanche",3,4,0],
[119,"c3_ira",4,8,0],
[121,"vt3_c_egide",2,2,0],
[125,"vt3_c_muralha",3,4,0],
[126,"c2_armadura",1,1,0],
[134,"c2_ira",4,8,0],
[138,"vt2_c_espectral",3,4,0],
[142,"vt2_c_ruptura",3,4,0],
[144,"a_barreira",3,2,400],
[152,"vt3_c_escudo",4,8,0],
[154,"c3_escudo",2,2,0],
[162,"vt3_c_inverno",4,8,0],
[170,"vt3_c_juizo",4,8,0],
[178,"vt3_c_avalanche",4,8,0],
[182,"vt3_c_egide",3,4,0],
[190,"vt3_c_muralha",4,8,0],
[191,"c_pele_ferro",1,1,0],
[193,"c2_armadura",2,2,0],
[201,"vt2_c_espectral",4,8,0],
[209,"vt2_c_ruptura",4,8,0],
[210,"c3_gelo",1,1,0],
[214,"c3_escudo",3,4,0],
[215,"c2_fe",1,1,0],
[223,"vt3_c_egide",4,8,0],
[224,"c_fe_sagrada",1,1,0],
[226,"c_pele_ferro",2,2,0],
[230,"c2_armadura",3,4,0],
[232,"c3_gelo",2,2,0],
[240,"c3_escudo",4,8,0],
[242,"c2_fe",2,2,0],
[244,"c_fe_sagrada",2,2,0],
[248,"c_pele_ferro",3,4,0],
[256,"c2_armadura",4,8,0],
[260,"c3_gelo",3,4,0],
[264,"c2_fe",3,4,0],
[268,"c_fe_sagrada",3,4,0],
[276,"c_pele_ferro",4,8,0],
[284,"c3_gelo",4,8,0],
[292,"c2_fe",4,8,0],
[300,"c_fe_sagrada",4,8,0]]},"magico":{"1":[[2,"vt_m_lanca",1,1,0],
[5,"vt_m_dreno",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_m_inverno",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_m_meteoros",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"a_mente_afiada",4,2,600],
[23,"a_mente_afiada",5,3,900],
[24,"a_fluxo",1,1,150],
[25,"vt_m_singular",1,1,0],
[26,"a_fluxo",2,1,250],
[27,"mg_foco",1,1,0],
[29,"vt_m_meteoros",2,2,0],
[30,"vt_m_manto",1,1,0],
[31,"a_poder_arcano",1,1,150],
[32,"a_poder_arcano",2,1,250],
[34,"vt_m_lanca",2,2,0],
[35,"vt_m_portas",1,1,0],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[49,"vt_m_portas",2,2,0],
[51,"mg_foco",2,2,0],
[55,"vt_m_sol",1,1,0],
[55,"vt_m_sol",2,2,0],
[58,"vt_m_portas",3,4,0],
[62,"vt_m_meteoros",3,4,0],
[63,"a_barreira",1,1,150],
[64,"a_barreira",2,1,250],
[65,"vt_m_decreto",1,1,0],
[66,"u_olhos_lince",1,1,150],
[67,"u_olhos_lince",2,1,250],
[69,"u_olhos_lince",3,2,400],
[70,"u_toque_brasgor",1,1,150],
[71,"u_toque_brasgor",2,1,250],
[73,"u_toque_brasgor",3,2,400],
[74,"u_faro_raro",1,1,150],
[75,"u_ima_butim",1,1,150],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[85,"vt_m_sol",3,4,0],
[89,"mg_foco",3,4,0],
[91,"vt_m_singular",2,2,0],
[93,"vt_m_dreno",2,2,0],
[97,"vt_m_lanca",3,4,0],
[99,"vt_m_manto",2,2,0],
[100,"mg_manto",1,1,0]],"2":[[2,"vt2_m_cometa",1,1,0],
[3,"vt_m_lanca",1,1,0],
[5,"vt_m_dreno",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_m_nevasca",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_m_corrente",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_m_meteoros",1,1,0],
[28,"vt_m_singular",1,1,0],
[29,"m2_foco",1,1,0],
[30,"vt2_m_coroa",1,1,0],
[31,"mg_foco",1,1,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"a_poder_arcano",3,2,400],
[37,"a_poder_arcano",4,2,600],
[40,"a_poder_arcano",5,3,900],
[45,"a_tempestade",1,5,2000],
[46,"vt2_m_fenda",1,1,0],
[47,"vt_m_portas",1,1,0],
[49,"vt2_m_corrente",2,2,0],
[51,"m2_foco",2,2,0],
[53,"mg_foco",2,2,0],
[55,"vt_m_sol",1,1,0],
[56,"vt_m_portas",2,2,0],
[58,"vt2_m_fenda",2,2,0],
[60,"vt2_m_apocalipse",1,1,0],
[61,"vt2_m_apocalipse",2,2,0],
[63,"vt2_m_cometa",2,2,0],
[65,"vt_m_decreto",1,1,0],
[66,"vt2_m_nevasca",2,2,0],
[68,"vt_m_meteoros",2,2,0],
[72,"m2_foco",3,4,0],
[76,"vt2_m_corrente",3,4,0],
[77,"a_barreira",1,1,150],
[78,"a_barreira",2,1,250],
[82,"mg_foco",3,4,0],
[86,"vt2_m_apocalipse",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[90,"u_olhos_lince",3,2,400],
[91,"u_toque_brasgor",1,1,150],
[92,"u_toque_brasgor",2,1,250],
[94,"u_toque_brasgor",3,2,400],
[95,"u_faro_raro",1,1,150],
[96,"u_ima_butim",1,1,150],
[97,"u_ima_butim",2,1,250],
[102,"u_lenda_cacada",1,5,2000],
[106,"vt_m_portas",3,4,0],
[110,"vt2_m_fenda",3,4,0],
[114,"vt2_m_cometa",3,4,0],
[116,"vt2_m_coroa",2,2,0],
[120,"vt2_m_nevasca",3,4,0],
[121,"m2_veu",1,1,0],
[129,"m2_foco",4,8,0],
[133,"vt_m_meteoros",3,4,0],
[141,"vt2_m_corrente",4,8,0],
[143,"a_barreira",3,2,400],
[151,"mg_foco",4,8,0],
[159,"vt2_m_apocalipse",4,8,0],
[167,"vt_m_portas",4,8,0],
[175,"vt2_m_fenda",4,8,0],
[179,"vt2_m_coroa",3,4,0],
[187,"vt2_m_cometa",4,8,0],
[195,"vt2_m_nevasca",4,8,0],
[196,"mg_manto",1,1,0],
[198,"m2_veu",2,2,0],
[199,"m2_arcano",1,1,0],
[200,"mg_poder_arcano",1,1,0]],"3":[[2,"vt3_m_onda",1,1,0],
[3,"vt2_m_cometa",1,1,0],
[4,"vt_m_lanca",1,1,0],
[5,"vt_m_dreno",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_m_redemoinho",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_m_maremoto",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_m_corrente",1,1,0],
[29,"vt2_m_nevasca",1,1,0],
[30,"vt3_m_veu",1,1,0],
[31,"vt_m_meteoros",1,1,0],
[32,"m3_foco",1,1,0],
[33,"m2_foco",1,1,0],
[34,"mg_foco",1,1,0],
[35,"a_poder_arcano",1,1,150],
[36,"a_poder_arcano",2,1,250],
[38,"a_poder_arcano",3,2,400],
[40,"a_poder_arcano",4,2,600],
[43,"a_poder_arcano",5,3,900],
[48,"a_tempestade",1,5,2000],
[49,"vt3_m_tufao",1,1,0],
[50,"vt_m_portas",1,1,0],
[51,"vt2_m_fenda",1,1,0],
[53,"m3_foco",2,2,0],
[55,"vt3_m_maremoto",2,2,0],
[57,"m2_foco",2,2,0],
[59,"mg_foco",2,2,0],
[60,"vt3_m_diluvio",1,1,0],
[61,"vt2_m_apocalipse",1,1,0],
[63,"vt3_m_diluvio",2,2,0],
[65,"vt_m_decreto",1,1,0],
[66,"vt2_m_corrente",2,2,0],
[70,"m3_foco",3,4,0],
[72,"vt3_m_tufao",2,2,0],
[74,"vt3_m_onda",2,2,0],
[76,"vt3_m_redemoinho",2,2,0],
[80,"m2_foco",3,4,0],
[82,"vt2_m_apocalipse",2,2,0],
[86,"vt3_m_maremoto",3,4,0],
[87,"a_barreira",1,1,150],
[88,"a_barreira",2,1,250],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[92,"u_olhos_lince",3,2,400],
[93,"u_toque_brasgor",1,1,150],
[94,"u_toque_brasgor",2,1,250],
[96,"u_toque_brasgor",3,2,400],
[97,"u_faro_raro",1,1,150],
[98,"u_ima_butim",1,1,150],
[99,"u_ima_butim",2,1,250],
[104,"u_lenda_cacada",1,5,2000],
[108,"mg_foco",3,4,0],
[112,"vt3_m_diluvio",3,4,0],
[113,"m3_veu",1,1,0],
[121,"m3_foco",4,8,0],
[125,"vt2_m_corrente",3,4,0],
[129,"vt3_m_tufao",3,4,0],
[131,"vt3_m_veu",2,2,0],
[135,"vt3_m_onda",3,4,0],
[139,"vt3_m_redemoinho",3,4,0],
[140,"m2_veu",1,1,0],
[148,"m2_foco",4,8,0],
[156,"vt3_m_maremoto",4,8,0],
[160,"vt2_m_apocalipse",3,4,0],
[162,"a_barreira",3,2,400],
[170,"mg_foco",4,8,0],
[178,"vt3_m_diluvio",4,8,0],
[180,"m3_veu",2,2,0],
[188,"vt2_m_corrente",4,8,0],
[196,"vt3_m_tufao",4,8,0],
[200,"vt3_m_veu",3,4,0],
[208,"vt3_m_onda",4,8,0],
[209,"mg_manto",1,1,0],
[211,"m2_veu",2,2,0],
[212,"m3_mares",1,1,0],
[220,"vt3_m_redemoinho",4,8,0],
[228,"vt2_m_apocalipse",4,8,0],
[229,"m2_arcano",1,1,0],
[233,"m3_veu",3,4,0],
[234,"mg_poder_arcano",1,1,0],
[242,"vt3_m_veu",4,8,0],
[244,"mg_manto",2,2,0],
[248,"m2_veu",3,4,0],
[250,"m3_mares",2,2,0],
[252,"m2_arcano",2,2,0],
[260,"m3_veu",4,8,0],
[262,"mg_poder_arcano",2,2,0],
[266,"mg_manto",3,4,0],
[274,"m2_veu",4,8,0],
[278,"m3_mares",3,4,0],
[282,"m2_arcano",3,4,0],
[286,"mg_poder_arcano",3,4,0],
[294,"mg_manto",4,8,0],
[296,"u_ima_butim",3,2,400],
[298,"u_ima_butim",4,2,600]]},"sacerdotisa":{"1":[[2,"vt_s_raio",1,1,0],
[5,"vt_s_cura",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[12,"u_ritmo_caca",5,3,900],
[13,"vt_s_castigo",1,1,0],
[14,"a_mente_afiada",1,1,150],
[15,"vt_s_nova",1,1,0],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt_s_purifica",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"vt_s_fonte",1,1,0],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[29,"vt_s_raio",2,2,0],
[30,"vt_s_bencao",1,1,0],
[31,"s_fe",1,1,0],
[32,"a_poder_arcano",1,1,150],
[33,"a_poder_arcano",2,1,250],
[35,"vt_s_danca",1,1,0],
[36,"a_poder_arcano",3,2,400],
[38,"a_poder_arcano",4,2,600],
[41,"a_poder_arcano",5,3,900],
[46,"a_tempestade",1,5,2000],
[47,"vt_s_milagre",1,1,0],
[49,"s_fe",2,2,0],
[53,"vt_s_raio",3,4,0],
[55,"vt_s_julgamento",1,1,0],
[56,"vt_s_julgamento",2,2,0],
[58,"vt_s_purifica",2,2,0],
[60,"vt_s_milagre",2,2,0],
[62,"vt_s_castigo",2,2,0],
[64,"vt_s_danca",2,2,0],
[65,"vt_s_ira",1,1,0],
[66,"u_olhos_lince",1,1,150],
[67,"u_olhos_lince",2,1,250],
[69,"u_olhos_lince",3,2,400],
[70,"u_toque_brasgor",1,1,150],
[71,"u_toque_brasgor",2,1,250],
[73,"u_toque_brasgor",3,2,400],
[74,"u_faro_raro",1,1,150],
[75,"u_ima_butim",1,1,150],
[76,"u_ima_butim",2,1,250],
[81,"u_lenda_cacada",1,5,2000],
[83,"vt_s_ira",2,2,0],
[87,"vt_s_ira",3,4,0],
[88,"a_barreira",1,1,150],
[89,"a_barreira",2,1,250],
[93,"s_fe",3,4,0],
[97,"vt_s_julgamento",3,4,0],
[99,"vt_s_bencao",2,2,0],
[100,"s_veu",1,1,0]],"2":[[2,"vt2_s_lanca",1,1,0],
[3,"vt_s_raio",1,1,0],
[5,"vt_s_cura",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[10,"u_ritmo_caca",4,2,600],
[13,"u_ritmo_caca",5,3,900],
[14,"vt2_s_prisao",1,1,0],
[15,"a_mente_afiada",1,1,150],
[16,"a_mente_afiada",2,1,250],
[18,"a_mente_afiada",3,2,400],
[20,"vt2_s_florescer",1,1,0],
[21,"a_mente_afiada",4,2,600],
[24,"a_mente_afiada",5,3,900],
[25,"a_fluxo",1,1,150],
[26,"a_fluxo",2,1,250],
[27,"vt_s_purifica",1,1,0],
[28,"vt_s_castigo",1,1,0],
[29,"vt_s_nova",1,1,0],
[30,"vt2_s_aurora",1,1,0],
[31,"s2_fe",1,1,0],
[32,"s_fe",1,1,0],
[34,"vt2_s_lanca",2,2,0],
[35,"a_poder_arcano",1,1,150],
[36,"a_poder_arcano",2,1,250],
[38,"a_poder_arcano",3,2,400],
[40,"a_poder_arcano",4,2,600],
[43,"a_poder_arcano",5,3,900],
[48,"a_tempestade",1,5,2000],
[49,"vt2_s_revoada",1,1,0],
[50,"vt_s_milagre",1,1,0],
[52,"s2_fe",2,2,0],
[54,"s_fe",2,2,0],
[55,"vt_s_julgamento",1,1,0],
[57,"vt_s_raio",2,2,0],
[59,"vt2_s_florescer",2,2,0],
[60,"vt2_s_juizo",1,1,0],
[62,"vt2_s_juizo",2,2,0],
[64,"vt2_s_revoada",2,2,0],
[65,"vt_s_ira",1,1,0],
[67,"vt_s_ira",2,2,0],
[71,"s2_fe",3,4,0],
[73,"vt2_s_prisao",2,2,0],
[77,"vt2_s_lanca",3,4,0],
[78,"a_barreira",1,1,150],
[79,"a_barreira",2,1,250],
[83,"s_fe",3,4,0],
[87,"vt2_s_juizo",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[91,"u_olhos_lince",3,2,400],
[92,"u_toque_brasgor",1,1,150],
[93,"u_toque_brasgor",2,1,250],
[95,"u_toque_brasgor",3,2,400],
[96,"u_faro_raro",1,1,150],
[97,"u_ima_butim",1,1,150],
[98,"u_ima_butim",2,1,250],
[103,"u_lenda_cacada",1,5,2000],
[107,"vt_s_raio",3,4,0],
[111,"vt_s_ira",3,4,0],
[113,"vt2_s_aurora",2,2,0],
[117,"vt2_s_florescer",3,4,0],
[118,"s2_veu",1,1,0],
[126,"s2_fe",4,8,0],
[130,"vt2_s_revoada",3,4,0],
[134,"vt2_s_prisao",3,4,0],
[136,"a_barreira",3,2,400],
[144,"vt2_s_lanca",4,8,0],
[152,"s_fe",4,8,0],
[160,"vt2_s_juizo",4,8,0],
[168,"vt_s_raio",4,8,0],
[176,"vt_s_ira",4,8,0],
[180,"vt2_s_aurora",3,4,0],
[188,"vt2_s_florescer",4,8,0],
[189,"s_veu",1,1,0],
[191,"s2_veu",2,2,0],
[199,"vt2_s_revoada",4,8,0],
[200,"s2_luz",1,1,0]],"3":[[2,"vt3_s_lunar",1,1,0],
[3,"vt2_s_lanca",1,1,0],
[4,"vt_s_raio",1,1,0],
[5,"vt_s_cura",1,1,0],
[10,"u_ritmo_caca",1,1,150],
[10,"u_ritmo_caca",2,1,250],
[10,"u_ritmo_caca",3,2,400],
[11,"u_ritmo_caca",4,2,600],
[14,"u_ritmo_caca",5,3,900],
[15,"vt3_s_espiritos",1,1,0],
[16,"a_mente_afiada",1,1,150],
[17,"a_mente_afiada",2,1,250],
[19,"a_mente_afiada",3,2,400],
[20,"vt3_s_jardim",1,1,0],
[22,"a_mente_afiada",4,2,600],
[25,"a_mente_afiada",5,3,900],
[26,"a_fluxo",1,1,150],
[27,"a_fluxo",2,1,250],
[28,"vt2_s_florescer",1,1,0],
[29,"vt2_s_prisao",1,1,0],
[30,"vt3_s_lua",1,1,0],
[31,"s3_fe",1,1,0],
[32,"s2_fe",1,1,0],
[33,"s_fe",1,1,0],
[34,"a_poder_arcano",1,1,150],
[35,"a_poder_arcano",2,1,250],
[37,"a_poder_arcano",3,2,400],
[39,"a_poder_arcano",4,2,600],
[42,"a_poder_arcano",5,3,900],
[47,"a_tempestade",1,5,2000],
[48,"vt3_s_coro",1,1,0],
[50,"s3_fe",2,2,0],
[52,"vt3_s_lunar",2,2,0],
[54,"s2_fe",2,2,0],
[56,"s_fe",2,2,0],
[58,"vt3_s_jardim",2,2,0],
[60,"vt3_s_luacheia",1,1,0],
[60,"vt2_s_juizo",1,1,0],
[62,"vt3_s_luacheia",2,2,0],
[66,"s3_fe",3,4,0],
[68,"vt2_s_lanca",2,2,0],
[70,"vt2_s_juizo",2,2,0],
[72,"vt3_s_espiritos",2,2,0],
[74,"vt3_s_coro",2,2,0],
[78,"s2_fe",3,4,0],
[82,"vt3_s_lunar",3,4,0],
[83,"a_barreira",1,1,150],
[84,"a_barreira",2,1,250],
[88,"vt3_s_luacheia",3,4,0],
[90,"u_olhos_lince",1,1,150],
[90,"u_olhos_lince",2,1,250],
[92,"u_olhos_lince",3,2,400],
[93,"u_toque_brasgor",1,1,150],
[94,"u_toque_brasgor",2,1,250],
[96,"u_toque_brasgor",3,2,400],
[97,"u_faro_raro",1,1,150],
[98,"u_ima_butim",1,1,150],
[99,"u_ima_butim",2,1,250],
[104,"u_lenda_cacada",1,5,2000],
[108,"s_fe",3,4,0],
[109,"s3_veu",1,1,0],
[117,"s3_fe",4,8,0],
[121,"vt3_s_jardim",3,4,0],
[123,"vt3_s_lua",2,2,0],
[127,"vt2_s_lanca",3,4,0],
[131,"vt2_s_juizo",3,4,0],
[132,"s2_veu",1,1,0],
[136,"vt3_s_espiritos",3,4,0],
[144,"s2_fe",4,8,0],
[148,"vt3_s_coro",3,4,0],
[156,"vt3_s_lunar",4,8,0],
[158,"a_barreira",3,2,400],
[166,"s_fe",4,8,0],
[174,"vt3_s_luacheia",4,8,0],
[176,"s3_veu",2,2,0],
[180,"vt3_s_lua",3,4,0],
[188,"vt3_s_jardim",4,8,0],
[196,"vt2_s_lanca",4,8,0],
[204,"vt2_s_juizo",4,8,0],
[205,"s_veu",1,1,0],
[207,"s2_veu",2,2,0],
[215,"vt3_s_espiritos",4,8,0],
[223,"vt3_s_coro",4,8,0],
[224,"s3_luz",1,1,0],
[228,"s3_veu",3,4,0],
[229,"s2_luz",1,1,0],
[237,"vt3_s_lua",4,8,0],
[238,"s_luz",1,1,0],
[240,"s_veu",2,2,0],
[244,"s2_veu",3,4,0],
[246,"s3_luz",2,2,0],
[254,"s3_veu",4,8,0],
[256,"s2_luz",2,2,0],
[258,"s_luz",2,2,0],
[262,"s_veu",3,4,0],
[270,"s2_veu",4,8,0],
[274,"s3_luz",3,4,0],
[278,"s2_luz",3,4,0],
[282,"s_luz",3,4,0],
[290,"s_veu",4,8,0],
[298,"s3_luz",4,8,0],
[300,"u_ima_butim",3,2,400]]}};
    const itens={"vt_l_soco":["Jab Rápido",1],
"vt_l_pisao":["Pisão de Guerra",1],
"u_ritmo_caca":["Ritmo de Caça","Mestre do Up"],
"vt_l_rajada":["Rajada de Socos",1],
"a_mente_afiada":["Mente Afiada","Arcanista"],
"vt_l_quebra":["Investida do Touro",1],
"vt_l_salto":["Salto do Titã",1],
"vt_l_gancho":["Gancho Ascendente",1],
"a_fluxo":["Fluxo Arcano","Arcanista"],
"vt_l_grito":["Esquiva",1],
"l_furia":["Instinto de Luta",1],
"a_poder_arcano":["Poder Arcano","Arcanista"],
"vt_l_chamas":["Punhos Flamejantes",1],
"a_tempestade":["Tempestade Arcana","Arcanista"],
"vt_l_onda":["Onda de Choque",1],
"vt_l_furia":["Fúria do Titã",1],
"vt_l_meteoro":["Punho Meteoro",1],
"u_olhos_lince":["Faro de Fragmento","Mestre do Up"],
"u_toque_brasgor":["Toque de Brasgor","Mestre do Up"],
"u_faro_raro":["Garimpeiro","Mestre do Up"],
"u_ima_butim":["Ímã de Butim","Mestre do Up"],
"u_lenda_cacada":["Veterano dos Mapas","Mestre do Up"],
"a_barreira":["Barreira Arcana","Arcanista"],
"l_pele":["Guarda Alta",1],
"vt2_l_dragao":["Punho do Dragão",2],
"vt2_l_pilares":["Pilares de Fogo",2],
"vt2_l_brasas":["Tempestade de Brasas",2],
"vt2_l_vulcao":["Coração do Vulcão",2],
"l2_furia":["Fúria do Duelista",2],
"vt2_l_massacre":["Massacre",2],
"vt2_l_cataclismo":["Cataclismo do Titã",2],
"l2_pele":["Pele de Magma",2],
"vt3_l_jab":["Jab Elétrico",3],
"vt3_l_gancho":["Gancho Trovejante",3],
"vt3_l_tempestade":["Tempestade de Punhos",3],
"vt3_l_pulso":["Pulso do Trovão",3],
"l3_furia":["Reflexo do Trovão",3],
"vt3_l_relampago":["Fúria Relâmpago",3],
"vt3_l_ceus":["Punho dos Céus",3],
"l3_pele":["Pele Estática",3],
"l3_braco":["Punho Elétrico",3],
"l2_braco":["Punho de Titã",2],
"l_braco":["Punho de Ferro",1],
"vt_a_perfura":["Flecha Perfurante",1],
"vt_a_leque":["Leque de Flechas",1],
"vt_a_veneno":["Flecha Venenosa",1],
"vt_a_chuva":["Chuva de Flechas",1],
"vt_a_salto":["Salto do Vento",1],
"vt_a_glacial":["Flecha Glacial",1],
"a_olho_aguia":["Olho de Águia",1],
"vt_a_foco":["Foco do Caçador",1],
"vt_a_trovao":["Flecha do Trovão",1],
"vt_a_tempestade":["Tempestade de Flechas",1],
"vt_a_lanca":["Lança Celestial",1],
"vt_a_fenix":["Flecha da Fênix",1],
"a_couro":["Couro de Patrulheira",1],
"vt2_a_rajada":["Rajada Tripla",2],
"vt2_a_espinhos":["Flecha de Espinhos",2],
"vt2_a_glacial":["Chuva Glacial",2],
"a2_falcao":["Olhos do Falcão",2],
"vt2_a_vento":["Espírito do Vento",2],
"vt2_a_falcao":["Falcão Espiritual",2],
"vt2_a_cometa":["Flecha do Cometa",2],
"a2_couro":["Couro Élfico",2],
"a2_mira":["Mira Perfeita",2],
"a_mira":["Mira Certeira",1],
"vt3_a_seiva":["Flecha de Seiva",3],
"vt3_a_raizes":["Raízes Vivas",3],
"vt3_a_espinhos":["Chuva de Espinhos",3],
"vt3_a_selva":["Espírito da Selva",3],
"a3_instinto":["Instinto Selvagem",3],
"vt3_a_enxame":["Enxame Venenoso",3],
"vt3_a_natureza":["Fúria da Natureza",3],
"a3_casca":["Casca de Carvalho",3],
"a3_mira":["Mira da Selva",3],
"vt_f_ceifa":["Ceifada",1],
"vt_f_gancho":["Gancho Sombrio",1],
"vt_f_colheita":["Colheita de Almas",1],
"vt_f_turbilhao":["Turbilhão da Foice",1],
"vt_f_marca":["Marca da Morte",1],
"vt_f_costas":["Golpe Pelas Costas",1],
"f_sede":["Sede de Sangue",1],
"vt_f_pacto":["Pacto de Sangue",1],
"vt_f_sangria":["Sangria",1],
"vt_f_espectro":["Ceifador Espectral",1],
"vt_f_necropole":["Necrópole",1],
"vt_f_execucao":["Execução",1],
"f_couraca":["Couraça de Ossos",1],
"vt2_f_rasgo":["Rasgo Carmesim",2],
"vt2_f_abismo":["Correntes do Abismo",2],
"vt2_f_cadaver":["Explosão de Cadáveres",2],
"vt2_f_ritual":["Ritual Sombrio",2],
"f2_sede":["Fome Carmesim",2],
"vt2_f_furia":["Fúria do Ceifador",2],
"vt2_f_juizo":["Juízo do Ceifador",2],
"f2_couraca":["Couraça do Ceifador",2],
"f2_gume":["Gume do Abismo",2],
"f_gume":["Gume Negro",1],
"vt3_f_vazio":["Corte do Vazio",3],
"vt3_f_grilhoes":["Grilhões Sombrios",3],
"vt3_f_garras":["Garras do Abismo",3],
"vt3_f_manto":["Manto do Vazio",3],
"f3_sede":["Fome do Vazio",3],
"vt3_f_danca":["Dança da Morte",3],
"vt3_f_eclipse":["Eclipse do Ceifador",3],
"f3_couraca":["Couraça Sombria",3],
"f3_gume":["Gume do Vazio",3],
"vt_corte":["Corte do Vazio",1],
"vt_estocada":["Estocada Relâmpago",1],
"vt_tormenta":["Tormenta de Aço",1],
"vt_lua":["Lua Carmesim",1],
"vt_anel":["Anel de Espadas",1],
"vt_prisao":["Prisão de Lâminas",1],
"vt_egide":["Égide Sagrada",1],
"vt_juizo":["Juízo Celestial",1],
"vt_ciclone":["Ciclone Carmesim",1],
"vt_cortes":["Mil Cortes Suspensos",1],
"vt_orbita":["Órbita Soberana",1],
"vt_iai":["Iai: Céu Partido",1],
"c_pele_ferro":["Pele de Ferro",1],
"vt2_c_ruptura":["Ruptura Sísmica",2],
"vt2_c_vendaval":["Vendaval de Lâminas",2],
"vt2_c_martelo":["Martelo Celestial",2],
"c2_ira":["Ira Justa",2],
"vt2_c_bastiao":["Bastião Divino",2],
"vt2_c_espectral":["Tempestade Espectral",2],
"vt2_c_cataclismo":["Cataclismo Sagrado",2],
"c2_armadura":["Armadura Sagrada",2],
"c2_fe":["Fé Inabalável",2],
"c_fe_sagrada":["Fé Sagrada",1],
"vt3_c_escudo":["Investida do Escudo Real",3],
"vt3_c_inverno":["Leque da Guarda Real",3],
"vt3_c_muralha":["Juramento de Aço",3],
"vt3_c_egide":["Estandarte do Rei",3],
"c3_ira":["Fúria do Guardião",3],
"vt3_c_avalanche":["Cavalgada Real",3],
"vt3_c_juizo":["Decreto do Rei",3],
"c3_escudo":["Escudo Real",3],
"c3_gelo":["Aço Real",3],
"vt_m_lanca":["Lança Ígnea",1],
"vt_m_dreno":["Drenagem Sombria",1],
"vt_m_inverno":["Inverno Eterno",1],
"vt_m_meteoros":["Meteoros",1],
"vt_m_singular":["Singularidade",1],
"mg_foco":["Foco Arcano",1],
"vt_m_manto":["Manto Arcano",1],
"vt_m_portas":["Portas do Infinito",1],
"vt_m_sol":["Sol do Fim",1],
"vt_m_decreto":["Decreto de Morte",1],
"mg_manto":["Manto Etéreo",1],
"vt2_m_cometa":["Cometa Arcano",2],
"vt2_m_nevasca":["Nevasca Eterna",2],
"vt2_m_corrente":["Corrente Arcana",2],
"m2_foco":["Foco Absoluto",2],
"vt2_m_coroa":["Coroa Estelar",2],
"vt2_m_fenda":["Fenda do Vazio",2],
"vt2_m_apocalipse":["Apocalipse Ígneo",2],
"m2_veu":["Véu Etéreo",2],
"m2_arcano":["Arcano Supremo",2],
"mg_poder_arcano":["Poder Arcano",1],
"vt3_m_onda":["Onda das Marés",3],
"vt3_m_redemoinho":["Redemoinho",3],
"vt3_m_maremoto":["Maremoto",3],
"vt3_m_veu":["Véu das Marés",3],
"m3_foco":["Olho da Tempestade",3],
"vt3_m_tufao":["Tufão",3],
"vt3_m_diluvio":["Dilúvio",3],
"m3_veu":["Véu de Bruma",3],
"m3_mares":["Poder das Marés",3],
"vt_s_raio":["Raio Solar",1],
"vt_s_cura":["Luz Curativa",1],
"vt_s_castigo":["Castigo Sagrado",1],
"vt_s_nova":["Nova Sagrada",1],
"vt_s_purifica":["Purificação",1],
"vt_s_fonte":["Fonte da Vida",1],
"vt_s_bencao":["Bênção do Sol",1],
"s_fe":["Fé Inabalável",1],
"vt_s_danca":["Dança Solar",1],
"vt_s_milagre":["Milagre",1],
"vt_s_julgamento":["Julgamento Divino",1],
"vt_s_ira":["Ira do Sol",1],
"s_veu":["Véu Sagrado",1],
"vt2_s_lanca":["Lança Celeste",2],
"vt2_s_prisao":["Prisão Celestial",2],
"vt2_s_florescer":["Florescer da Vida",2],
"vt2_s_aurora":["Aurora Celeste",2],
"s2_fe":["Fé Radiante",2],
"vt2_s_revoada":["Revoada Celeste",2],
"vt2_s_juizo":["Juízo Celestial",2],
"s2_veu":["Manto Celestial",2],
"s2_luz":["Luz Celeste",2],
"vt3_s_lunar":["Raio Lunar",3],
"vt3_s_espiritos":["Chamas Espirituais",3],
"vt3_s_jardim":["Jardim Lunar",3],
"vt3_s_lua":["Bênção da Lua",3],
"s3_fe":["Fé Lunar",3],
"vt3_s_coro":["Coro Celestial",3],
"vt3_s_luacheia":["Lua Cheia",3],
"s3_veu":["Véu Prateado",3],
"s3_luz":["Luz da Lua",3],
"s_luz":["Luz Interior",1]};
    // Técnicas por classe: identificador, nome, tier, nível, papel, %/s teórico e prioridades (área, PvP, defesa).
    const catalogo={"cavaleiro":[["c_fe_sagrada","Fé Sagrada",1,10,"base",0,0],
["c_pele_ferro","Pele de Ferro",1,25,"vida",0,0],
["vt_corte","Corte do Vazio",1,1,"ataque",52.22,0],
["vt_estocada","Estocada Relâmpago",1,5,"ataque",50.0,2],
["vt_tormenta","Tormenta de Aço",1,10,"ataque",63.0,1],
["vt_lua","Lua Carmesim",1,15,"ataque",28.89,0],
["vt_anel","Anel de Espadas",1,20,"ataque",32.0,1],
["vt_prisao","Prisão de Lâminas",1,25,"ataque",37.92,2],
["vt_egide","Égide Sagrada",1,30,"reforço",0.0,4],
["vt_juizo","Juízo Celestial",1,35,"ataque",40.0,0],
["vt_ciclone","Ciclone Carmesim",1,45,"ataque",54.38,1],
["vt_cortes","Mil Cortes Suspensos",1,55,"ataque",44.44,0],
["vt_orbita","Órbita Soberana",1,65,"ataque",50.91,1],
["vt_iai","Iai: Céu Partido",1,75,"ataque",50.0,0],
["c2_fe","Fé Inabalável",2,10,"base",0,0],
["c2_ira","Ira Justa",2,20,"crit",0,0],
["c2_armadura","Armadura Sagrada",2,25,"vida",0,0],
["vt2_c_ruptura","Ruptura Sísmica",2,1,"ataque",78.4,1],
["vt2_c_vendaval","Vendaval de Lâminas",2,10,"ataque",77.0,1],
["vt2_c_martelo","Martelo Celestial",2,20,"ataque",55.58,2],
["vt2_c_bastiao","Bastião Divino",2,30,"reforço",0.0,0],
["vt2_c_espectral","Tempestade Espectral",2,45,"ataque",78.67,1],
["vt2_c_cataclismo","Cataclismo Sagrado",2,60,"ataque",74.65,1],
["c3_gelo","Aço Real",3,10,"base",0,0],
["c3_ira","Fúria do Guardião",3,20,"crit",0,0],
["c3_escudo","Escudo Real",3,25,"vida",0,0],
["vt3_c_escudo","Investida do Escudo Real",3,1,"ataque",112.6,2],
["vt3_c_inverno","Leque da Guarda Real",3,10,"ataque",111.85,1],
["vt3_c_muralha","Juramento de Aço",3,20,"ataque",83.43,2],
["vt3_c_egide","Estandarte do Rei",3,30,"reforço",0.0,0],
["vt3_c_avalanche","Cavalgada Real",3,45,"ataque",108.6,1],
["vt3_c_juizo","Decreto do Rei",3,60,"ataque",111.72,1]],"magico":[["mg_poder_arcano","Poder Arcano",1,10,"base",0,0],
["mg_foco","Foco Arcano",1,25,"crit",0,0],
["mg_manto","Manto Etéreo",1,30,"vida",0,0],
["vt_m_lanca","Lança Ígnea",1,1,"ataque",42.86,0],
["vt_m_dreno","Drenagem Sombria",1,5,"ataque",25.71,0],
["vt_m_inverno","Inverno Eterno",1,10,"ataque",16.0,3],
["vt_m_meteoros","Meteoros",1,15,"ataque",54.55,1],
["vt_m_pulso","Pulso Vital",1,20,"utilidade",0.0,6],
["vt_m_singular","Singularidade",1,25,"ataque",27.69,3],
["vt_m_manto","Manto Arcano",1,30,"reforço",0.0,0],
["vt_m_portas","Portas do Infinito",1,35,"ataque",66.67,1],
["vt_m_hora","Hora Zero",1,45,"utilidade",0.0,2],
["vt_m_sol","Sol do Fim",1,55,"ataque",53.57,1],
["vt_m_decreto","Decreto de Morte",1,65,"utilidade",0.0,0],
["m2_arcano","Arcano Supremo",2,10,"base",0,0],
["m2_foco","Foco Absoluto",2,25,"crit",0,0],
["m2_veu","Véu Etéreo",2,30,"vida",0,0],
["vt2_m_cometa","Cometa Arcano",2,1,"ataque",60.71,0],
["vt2_m_nevasca","Nevasca Eterna",2,10,"ataque",56.54,3],
["vt2_m_corrente","Corrente Arcana",2,20,"ataque",89.86,1],
["vt2_m_coroa","Coroa Estelar",2,30,"reforço",0.0,0],
["vt2_m_fenda","Fenda do Vazio",2,45,"ataque",64.4,0],
["vt2_m_apocalipse","Apocalipse Ígneo",2,60,"ataque",73.0,1],
["m3_mares","Poder das Marés",3,10,"base",0,0],
["m3_foco","Olho da Tempestade",3,25,"crit",0,0],
["m3_veu","Véu de Bruma",3,30,"vida",0,0],
["vt3_m_onda","Onda das Marés",3,1,"ataque",83.29,0],
["vt3_m_redemoinho","Redemoinho",3,10,"ataque",79.38,3],
["vt3_m_maremoto","Maremoto",3,20,"ataque",131.0,3],
["vt3_m_veu","Véu das Marés",3,30,"reforço",0.0,0],
["vt3_m_tufao","Tufão",3,45,"ataque",88.8,0],
["vt3_m_diluvio","Dilúvio",3,60,"ataque",121.81,1]],"arqueira":[["a_mira","Mira Certeira",1,10,"base",0,0],
["a_olho_aguia","Olho de Águia",1,20,"crit",0,0],
["a_couro","Couro de Patrulheira",1,25,"vida",0,0],
["vt_a_perfura","Flecha Perfurante",1,1,"ataque",53.33,0],
["vt_a_leque","Leque de Flechas",1,5,"ataque",83.33,1],
["vt_a_veneno","Flecha Venenosa",1,10,"ataque",41.25,0],
["vt_a_chuva","Chuva de Flechas",1,15,"ataque",36.36,1],
["vt_a_salto","Salto do Vento",1,20,"ataque",42.22,2],
["vt_a_glacial","Flecha Glacial",1,25,"ataque",23.33,6],
["vt_a_foco","Foco do Caçador",1,30,"reforço",0.0,0],
["vt_a_trovao","Flecha do Trovão",1,35,"ataque",60.0,3],
["vt_a_tempestade","Tempestade de Flechas",1,45,"ataque",44.0,1],
["vt_a_lanca","Lança Celestial",1,55,"ataque",45.83,2],
["vt_a_fenix","Flecha da Fênix",1,65,"ataque",42.0,1],
["a2_mira","Mira Perfeita",2,10,"base",0,0],
["a2_falcao","Olhos do Falcão",2,20,"crit",0,0],
["a2_couro","Couro Élfico",2,25,"vida",0,0],
["vt2_a_rajada","Rajada Tripla",2,1,"ataque",82.8,0],
["vt2_a_espinhos","Flecha de Espinhos",2,10,"ataque",67.33,0],
["vt2_a_glacial","Chuva Glacial",2,20,"ataque",70.15,3],
["vt2_a_vento","Espírito do Vento",2,30,"reforço",0.0,0],
["vt2_a_falcao","Falcão Espiritual",2,45,"ataque",58.67,2],
["vt2_a_cometa","Flecha do Cometa",2,60,"ataque",65.25,1],
["a3_mira","Mira da Selva",3,10,"base",0,0],
["a3_instinto","Instinto Selvagem",3,20,"crit",0,0],
["a3_casca","Casca de Carvalho",3,25,"vida",0,0],
["vt3_a_seiva","Flecha de Seiva",3,1,"ataque",132.8,0],
["vt3_a_raizes","Raízes Vivas",3,10,"ataque",108.23,2],
["vt3_a_espinhos","Chuva de Espinhos",3,20,"ataque",116.21,1],
["vt3_a_selva","Espírito da Selva",3,30,"reforço",0.0,0],
["vt3_a_enxame","Enxame Venenoso",3,45,"ataque",89.8,1],
["vt3_a_natureza","Fúria da Natureza",3,60,"ataque",102.66,1]],"heroifoice":[["f_gume","Gume Negro",1,10,"base",0,0],
["f_sede","Sede de Sangue",1,20,"crit",0,0],
["f_couraca","Couraça de Ossos",1,25,"vida",0,0],
["vt_f_ceifa","Ceifada",1,1,"ataque",66.44,0],
["vt_f_gancho","Gancho Sombrio",1,5,"ataque",27.86,6],
["vt_f_colheita","Colheita de Almas",1,10,"ataque",26.0,1],
["vt_f_turbilhao","Turbilhão da Foice",1,15,"ataque",39.0,1],
["vt_f_marca","Marca da Morte",1,20,"ataque",37.82,2],
["vt_f_costas","Golpe Pelas Costas",1,25,"ataque",49.11,2],
["vt_f_pacto","Pacto de Sangue",1,30,"reforço",0.0,0],
["vt_f_sangria","Sangria",1,35,"ataque",25.07,0],
["vt_f_espectro","Ceifador Espectral",1,45,"ataque",58.5,1],
["vt_f_necropole","Necrópole",1,55,"ataque",42.25,1],
["vt_f_execucao","Execução",1,65,"ataque",65.0,2],
["f2_gume","Gume do Abismo",2,10,"base",0,0],
["f2_sede","Fome Carmesim",2,20,"crit",0,0],
["f2_couraca","Couraça do Ceifador",2,25,"vida",0,0],
["vt2_f_rasgo","Rasgo Carmesim",2,1,"ataque",89.6,0],
["vt2_f_abismo","Correntes do Abismo",2,10,"ataque",64.77,3],
["vt2_f_cadaver","Explosão de Cadáveres",2,20,"ataque",81.64,1],
["vt2_f_ritual","Ritual Sombrio",2,30,"reforço",0.0,0],
["vt2_f_furia","Fúria do Ceifador",2,45,"ataque",77.9,0],
["vt2_f_juizo","Juízo do Ceifador",2,60,"ataque",85.12,1],
["f3_gume","Gume do Vazio",3,10,"base",0,0],
["f3_sede","Fome do Vazio",3,20,"crit",0,0],
["f3_couraca","Couraça Sombria",3,25,"vida",0,0],
["vt3_f_vazio","Corte do Vazio",3,1,"ataque",128.8,0],
["vt3_f_grilhoes","Grilhões Sombrios",3,10,"ataque",90.38,2],
["vt3_f_garras","Garras do Abismo",3,20,"ataque",112.0,1],
["vt3_f_manto","Manto do Vazio",3,30,"reforço",0.0,0],
["vt3_f_danca","Dança da Morte",3,45,"ataque",107.65,3],
["vt3_f_eclipse","Eclipse do Ceifador",3,60,"ataque",116.62,1]],"lutador":[["l_braco","Punho de Ferro",1,10,"base",0,0],
["l_furia","Instinto de Luta",1,20,"crit",0,0],
["l_pele","Guarda Alta",1,25,"vida",0,0],
["vt_l_soco","Jab Rápido",1,1,"ataque",78.0,0],
["vt_l_pisao","Pisão de Guerra",1,5,"ataque",22.86,1],
["vt_l_rajada","Rajada de Socos",1,10,"ataque",39.0,0],
["vt_l_quebra","Investida do Touro",1,15,"ataque",38.0,2],
["vt_l_salto","Salto do Titã",1,20,"ataque",34.18,0],
["vt_l_gancho","Gancho Ascendente",1,25,"ataque",45.56,2],
["vt_l_grito","Esquiva",1,30,"reforço",0.0,6],
["vt_l_chamas","Punhos Flamejantes",1,35,"ataque",23.14,0],
["vt_l_onda","Onda de Choque",1,45,"ataque",51.5,1],
["vt_l_furia","Fúria do Titã",1,55,"ataque",37.0,1],
["vt_l_meteoro","Punho Meteoro",1,65,"ataque",57.0,0],
["l2_braco","Punho de Titã",2,10,"base",0,0],
["l2_furia","Fúria do Duelista",2,20,"crit",0,0],
["l2_pele","Pele de Magma",2,25,"vida",0,0],
["vt2_l_dragao","Punho do Dragão",2,1,"ataque",93.2,0],
["vt2_l_pilares","Pilares de Fogo",2,10,"ataque",58.46,1],
["vt2_l_brasas","Tempestade de Brasas",2,20,"ataque",75.21,1],
["vt2_l_vulcao","Coração do Vulcão",2,30,"reforço",0.0,0],
["vt2_l_massacre","Massacre",2,45,"ataque",68.85,0],
["vt2_l_cataclismo","Cataclismo do Titã",2,60,"ataque",75.0,1],
["l3_braco","Punho Elétrico",3,10,"base",0,0],
["l3_furia","Reflexo do Trovão",3,20,"crit",0,0],
["l3_pele","Pele Estática",3,25,"vida",0,0],
["vt3_l_jab","Jab Elétrico",3,1,"ataque",168.0,0],
["vt3_l_gancho","Gancho Trovejante",3,10,"ataque",81.85,2],
["vt3_l_tempestade","Tempestade de Punhos",3,20,"ataque",102.93,1],
["vt3_l_pulso","Pulso do Trovão",3,30,"reforço",0.0,0],
["vt3_l_relampago","Fúria Relâmpago",3,45,"ataque",95.25,3],
["vt3_l_ceus","Punho dos Céus",3,60,"ataque",102.66,1]],"sacerdotisa":[["s_luz","Luz Interior",1,10,"base",0,0],
["s_fe","Fé Inabalável",1,20,"crit",0,0],
["s_veu","Véu Sagrado",1,25,"vida",0,0],
["vt_s_raio","Raio Solar",1,1,"ataque",51.11,0],
["vt_s_cura","Luz Curativa",1,5,"utilidade",0.0,6],
["vt_s_castigo","Castigo Sagrado",1,10,"ataque",22.5,0],
["vt_s_nova","Nova Sagrada",1,15,"ataque",16.0,1],
["vt_s_purifica","Purificação",1,20,"ataque",27.27,2],
["vt_s_fonte","Fonte da Vida",1,25,"ataque",14.06,3],
["vt_s_bencao","Bênção do Sol",1,30,"reforço",0.0,0],
["vt_s_danca","Dança Solar",1,35,"ataque",21.43,1],
["vt_s_milagre","Milagre",1,45,"ataque",27.27,7],
["vt_s_julgamento","Julgamento Divino",1,55,"ataque",32.5,0],
["vt_s_ira","Ira do Sol",1,65,"ataque",50.0,1],
["s2_luz","Luz Celeste",2,10,"base",0,0],
["s2_fe","Fé Radiante",2,20,"crit",0,0],
["s2_veu","Manto Celestial",2,25,"vida",0,0],
["vt2_s_lanca","Lança Celeste",2,1,"ataque",68.8,0],
["vt2_s_prisao","Prisão Celestial",2,10,"ataque",40.77,2],
["vt2_s_florescer","Florescer da Vida",2,20,"ataque",45.0,1],
["vt2_s_aurora","Aurora Celeste",2,30,"reforço",0.0,0],
["vt2_s_revoada","Revoada Celeste",2,45,"ataque",41.0,1],
["vt2_s_juizo","Juízo Celestial",2,60,"ataque",65.44,1],
["s3_luz","Luz da Lua",3,10,"base",0,0],
["s3_fe","Fé Lunar",3,20,"crit",0,0],
["s3_veu","Véu Prateado",3,25,"vida",0,0],
["vt3_s_lunar","Raio Lunar",3,1,"ataque",111.4,0],
["vt3_s_espiritos","Chamas Espirituais",3,10,"ataque",63.54,0],
["vt3_s_jardim","Jardim Lunar",3,20,"ataque",69.25,3],
["vt3_s_lua","Bênção da Lua",3,30,"reforço",0.0,0],
["vt3_s_coro","Coro Celestial",3,45,"ataque",63.1,1],
["vt3_s_luacheia","Lua Cheia",3,60,"ataque",100.38,3]]};
    // T4 (3.43.44): técnicas e passivas do Tier 4 conforme data_skills; área/PvP marcados pela descrição.
    Object.entries({
cavaleiro:[["vt4_c_lanca","Lança do Firmamento",4,1,"ataque",157.4,1],["vt4_c_cruz","Cruz do Firmamento",4,10,"ataque",226.46,1],["vt4_c_estrelas","Julgamento Estelar",4,20,"ataque",112.64,2],["vt4_c_aureola","Auréola do Paladino",4,30,"reforço",0,4],["vt4_c_tempestade","Tempestade Celeste",4,45,"ataque",147.3,1],["vt4_c_firmamento","Queda do Firmamento",4,60,"ataque",150.63,1],["c4_fe","Fé do Firmamento",4,10,"base",0,0],["c4_ira","Julgamento Celeste",4,20,"crit",0,0],["c4_armadura","Armadura Estelar",4,25,"vida",0,0]],
magico:[["vt4_m_estrela","Estrela Cadente",4,1,"ataque",112.14,2],["vt4_m_gravidade","Poço Gravitacional",4,10,"ataque",108.62,1],["vt4_m_raios","Tempestade do Vazio",4,20,"ataque",253.14,2],["vt4_m_relogio","Relógio Cósmico",4,30,"reforço",0,4],["vt4_m_sinfonia","Sinfonia Cósmica",4,45,"ataque",120.45,1],["vt4_m_bigbang","Big Bang",4,60,"ataque",167.59,2],["m4_cosmos","Poder Cósmico",4,10,"base",0,0],["m4_foco","Olhar do Vazio",4,25,"crit",0,0],["m4_veu","Véu das Estrelas",4,30,"vida",0,0]],
arqueira:[["vt4_a_gelida","Flecha Estelar Gélida",4,1,"ataque",186.2,1],["vt4_a_ardente","Chuva Ardente",4,10,"ataque",148.92,2],["vt4_a_prisma","Flecha Prismática",4,20,"ataque",156.64,1],["vt4_a_constelacao","Constelação",4,30,"reforço",0,4],["vt4_a_estrelas","Rajada de Estrelas",4,45,"ataque",121.45,1],["vt4_a_supernova","Supernova",4,60,"ataque",138.84,1],["a4_mira","Mira Estelar",4,10,"base",0,0],["a4_olho","Olho da Constelação",4,20,"crit",0,0],["a4_manto","Manto Celeste",4,25,"vida",0,0]],
heroifoice:[["vt4_f_ossos","Ceifa dos Ossos",4,1,"ataque",180.8,2],["vt4_f_profano","Ritual Profano",4,10,"ataque",123.85,2],["vt4_f_berserk","Berserk Sangrento",4,20,"ataque",151.71,1],["vt4_f_coroa","Coroa de Ossos",4,30,"reforço",0,4],["vt4_f_colheita","Colheita Sangrenta",4,45,"ataque",146.05,1],["vt4_f_apocalipse","Apocalipse do Ceifador",4,60,"ataque",222.81,1],["f4_gume","Gume Sangrento",4,10,"base",0,0],["f4_sede","Sede de Ossos",4,20,"crit",0,0],["f4_couraca","Couraça de Ossos",4,25,"vida",0,0]],
lutador:[["vt4_l_magma","Soco de Magma",4,1,"ataque",235,2],["vt4_l_terremoto","Terremoto",4,10,"ataque",112.62,1],["vt4_l_vulcanico","Salto Vulcânico",4,20,"ataque",138.86,1],["vt4_l_coracao","Coração de Magma",4,30,"reforço",0,4],["vt4_l_milpunhos","Mil Punhos de Magma",4,45,"ataque",129.25,1],["vt4_l_colosso","Colosso de Magma",4,60,"ataque",138.81,1],["l4_braco","Punho de Magma",4,10,"base",0,0],["l4_furia","Fúria do Colosso",4,20,"crit",0,0],["l4_pele","Pele de Rocha",4,25,"vida",0,0]],
sacerdotisa:[["vt4_s_vida","Raio da Vida",4,1,"ataque",156,2],["vt4_s_vinhas","Vinhas Sagradas",4,10,"ataque",87.77,2],["vt4_s_floresta","Floresta Sagrada",4,20,"ataque",109.88,1],["vt4_s_arvore","Árvore da Vida",4,30,"reforço",0,4],["vt4_s_revoada","Revoada da Vida",4,45,"ataque",86.35,1],["vt4_s_genese","Gênese",4,60,"ataque",135.28,1],["s4_luz","Luz da Vida",4,10,"base",0,0],["s4_fe","Fé Florescente",4,20,"crit",0,0],["s4_veu","Casca Sagrada",4,25,"vida",0,0]]}).forEach(([cl,lista])=>catalogo[cl].push(...lista));
    const nomes={sacerdotisa:'Sacerdotisa',magico:'Mágico',lutador:'Lutador',arqueira:'Arqueira',heroifoice:'Ceifador',cavaleiro:'Cavaleiro'};
    for(const lista of Object.values(catalogo))for(const [id,n,t] of lista)itens[id]=[n,t];
    Object.assign(itens,{
        d_chave_mestra:['Chave Mestra','Delver'],d_saqueador:['Saqueador','Delver'],d_pele_pedra:['Pele de Pedra','Delver'],
        d_folego_heroi:['Fôlego de Herói','Delver'],d_pe_leve:['Pé Leve','Delver'],d_lenda_masmorra:['Lenda da Masmorra','Delver'],
        j_maos_ourives:['Mãos de Ourives','Joalheiro'],j_olho_clinico:['Olho Clínico','Joalheiro'],
        j_pechincha:['Pechincha','Joalheiro'],j_obra_prima:['Obra-Prima','Joalheiro'],
        g_passo_arena:['Passo de Arena','Gladiador'],g_folego_arena:['Fôlego de Arena','Gladiador'],g_pele_dura:['Pele Dura','Gladiador'],g_golpe_sujo:['Golpe Sujo','Gladiador'],g_vigor_campeao:['Vigor de Campeão','Gladiador'],
        g_campeao_coliseu:['Campeão do Coliseu','Gladiador']
    });
    // 3.43.44: ordem da barra = prioridade de uso. O bot dispara pela ordem da barra, então:
    //  1º buff (reforço), depois os ataques na ordem de maior dano/recarga ajustado pelos ranks.
    //  Farm: área primeiro (limpar grupos) e depois alvo único.
    //  World Boss: alvo único/dano puro por DPS.
    //  DG: poucas de área (no máximo 2, para os grupos fáceis) e o resto alvo único, priorizando o chefe.
    //  PvP: controle/PvP primeiro, depois dano; utilidade por último.
    function barra(cl,t,nv,tipo,ranks){
        const disponiveis=catalogo[cl].filter(([id,,tr,lv])=>tr<=t&&lv<=nv&&(!ranks||ranks[id]));
        const ganho=r=>{const extra=(ranks?.[r[0]]||1)-1;return r[5]*(1+.10*extra)/(1-.05*extra)};
        const area=r=>(r[6]&1)!==0, pvp=r=>(r[6]&2)!==0;
        const dano=disponiveis.filter(r=>r[5]&&r[4]==='ataque').sort((a,b)=>ganho(b)-ganho(a));
        const lista=[];
        const incluir=r=>{if(r&&!lista.includes(r)&&lista.length<8)lista.push(r)};
        const buff=disponiveis.filter(r=>r[4]==='reforço').at(-1);
        const util=disponiveis.filter(r=>r[4]==='utilidade'&&(r[6]&4)).sort((a,b)=>ganho(b)-ganho(a))[0];
        incluir(buff);
        if(tipo==='pvp'){
            dano.filter(pvp).forEach(incluir);
            dano.filter(r=>!pvp(r)).forEach(incluir);
            incluir(util);
        }else if(tipo==='dg'){
            const areaSkills=dano.filter(area).slice(0,2);
            // Reserva as vagas das poucas de área e preenche o resto com alvo único (chefe).
            const restam=8-lista.length-areaSkills.length;
            dano.filter(r=>!area(r)).slice(0,Math.max(0,restam)).forEach(incluir);
            areaSkills.forEach(incluir);
        }else if(tipo==='farm'||tipo==='boss'){
            if(tipo==='farm'){
                dano.filter(area).forEach(incluir);
                dano.filter(r=>!area(r)).forEach(incluir);
                incluir(util);
            }else{
                dano.forEach(incluir);
                incluir(util);
            }
        }else{
            dano.forEach(incluir);
            incluir(util);
        }
        return lista.slice(0,8);
    }
    Object.assign(itens,{
        j_afinidade:['Afinidade Natural','Joalheiro'],j_mao_aldric:['Mão de Aldric','Joalheiro'],
        p_isca_certeira:['Isca Certeira','Pescador'],p_paciencia:['Paciência','Pescador'],
        p_linha_forte:['Linha Forte','Pescador'],p_pesca_farta:['Pesca Farta','Pescador'],
        p_faro_raridade:['Faro de Raridade','Pescador'],p_mestre_aguas:['Mestre das Águas','Pescador']
    });
    // 3.43.44: nível máximo por Tier do herói (T1 100, T2 200, T3 400, T4 600).
    const LIMITES_TIER={1:100,2:200,3:400,4:600};
    function criarEspecial(cl,t,b,tipo){
        const pvp=b===3,rota=[],ranks={},gastos={},limite=LIMITES_TIER[t]||100*t;
        const arc=[['a_mente_afiada',5,10],['a_fluxo',2,10],['a_poder_arcano',5,25],['a_tempestade',1,40]];
        const dg=[['d_chave_mestra',5,10],['d_saqueador',2,10],['d_pele_pedra',5,25],['d_lenda_masmorra',1,40]];
        const forja=[['j_maos_ourives',5,10],['j_olho_clinico',5,10],['j_pechincha',5,25],
            ['j_obra_prima',1,40],['j_mao_aldric',5,40],['j_afinidade',5,25]];
        // 3.43.87: Pescador mínimo focado em OURO (o ouro da pesca vem só do Mestre das Águas:
        // 6% por pescaria de 100 + 15×nível; peixes/Siri/Camarão são só troféus, não viram ouro).
        // O capstone exige Nv 40 + 20 pontos gastos na árvore e custa 5 pontos (total 25).
        // Paciência 5 (9 pts) = -25% espera → mais lançamentos/hora → mais tesouros.
        // Pesca Farta 2 (2 pts) + Linha Forte 5 (9 pts) = 11 pts: completam os 20 exigidos.
        // Linha Forte 5 alarga a faixa verde e evita perder peixe por atraso; Isca Certeira fica
        // de fora porque o bot fisga em milissegundos e não precisa de +40% de tempo de reação.
        // Faro de Raridade só dá troféus raros — não rende ouro.
        const pesca=[['p_paciencia',5,10],['p_pesca_farta',2,25],['p_linha_forte',5,25],
            ['p_mestre_aguas',1,40]];
        // Build 2 (DG/Pescaria para ouro): T1 = Pescador + Delver + Arcanista (sem Joalheiro,
        // 99 pontos não pagam a árvore); T2 em diante = Joalheiro (árvore completa) primeiro,
        // depois Pescador, depois Delver + Arcanista (3.43.146).
        const profissao=t===1?[...pesca]:[...forja,...pesca];
        const arena=[['g_golpe_sujo',5,10],['g_pele_dura',5,10],['g_vigor_campeao',2,25],['g_campeao_coliseu',1,40]];
        const fases=pvp?[[10,arena],[45,arc],[105,[['g_vigor_campeao',5,25],['a_barreira',4,25]]],[205,[['g_passo_arena',4,40],['g_folego_arena',3,25],['a_barreira',5,25]]]]:
            [[10,profissao],[52,dg],[85,t===1?[['a_mente_afiada',4,10],['a_fluxo',2,10],['a_poder_arcano',2,25]]:arc],[160,[['d_pe_leve',4,25]]],[205,[['d_folego_heroi',4,40],['d_pe_leve',5,25],['a_barreira',4,25]]]];
        let saldo=0;
        for(let nv=2;nv<=limite;nv++){
            saldo++;
            const lista=catalogo[cl].filter(x=>x[2]<=t&&x[3]<=nv);
            const ativas=barra(cl,t,nv,pvp?'pvp':'dg');
            const passivas=lista.filter(x=>['crit','vida','base'].includes(x[4])).reverse();
            const alvos=[...new Set([...ativas.slice(0,3),...passivas.filter(x=>x[4]==='crit'),...ativas,...passivas])];
            while(saldo){
                const formando=!pvp&&profissao.some(([id,r])=>(ranks[id]||0)<r);
                let id=formando?null:ativas.find(x=>!ranks[x[0]])?.[0];
                if(!id)for(const [inicio,grupo] of fases){
                    if(nv<inicio)continue;
                    // 3.43.146: no T2+ a Build 2 termina a árvore do Joalheiro antes de começar
                    // o Pescador (inclusive nos níveis em que o Joalheiro só reserva pontos).
                    const lista=(grupo===profissao&&t>=2&&forja.some(([k,r])=>(ranks[k]||0)<r))?forja:grupo;
                    const alvo=lista.find(([k,r,lv])=>!(grupo===profissao&&nv<40&&((ranks[k]||0)>=4)&&['j_afinidade','p_linha_forte'].includes(k))&&nv>=lv&&(ranks[k]||0)<r&&
                        (gastos[itens[k][1]]||0)>=(lv===40?20:lv===25?8:0));
                    if(alvo){id=alvo[0];break;}
                }
                if(formando&&!id)break;
                if(!id){
                    const candidatas=alvos.filter(x=>{
                        const n=ranks[x[0]]||0;
                        return n<(x[4]==='utilidade'?1:4)&&2**n<=saldo+limite-nv;
                    });
                    const peso=x=>({crit:5,vida:pvp?3:1,base:.5,'reforço':1.5}[x[4]]||1+x[5]/60)/2**(ranks[x[0]]||0);
                    id=candidatas.sort((a,b)=>peso(b)-peso(a))[0]?.[0];
                }
                if(!id)break;
                const n=ranks[id]||0,aba=itens[id][1],maestria=typeof aba==='string';
                const final=['a_tempestade','d_lenda_masmorra','g_campeao_coliseu','j_obra_prima','p_mestre_aguas'].includes(id);
                const pts=final?5:maestria?[1,1,2,2,3][n]:2**n;
                if(pts>saldo)break;
                const ouro=final?2000:maestria?[150,250,400,600,900][n]:0;
                saldo-=pts;ranks[id]=n+1;gastos[aba]=(gastos[aba]||0)+pts;
                rota.push([nv,id,n+1,pts,ouro]);
            }
        }
        return rota;
    }
    // Mantém a barra de referência, os desbloqueios e os pontos de suporte.
    // Maximiza o dano estimado dos ataques com o orçamento livre de ranks.
    const mult=r=>(1+.10*(r-1))/(1-.05*(r-1));
    function otimizar(cl,t,b,original){
        const fim=LIMITES_TIER[t]||100*t,final=Object.fromEntries(original.map(x=>[x[1],x[2]]));
        const tipo=['','farm','dg','pvp'][b];
        const ativos=barra(cl,t,fim,tipo,final).filter(x=>x[5]);
        const peso=x=>x[5]*(b===3?1:(x[6]&1)?(b===2?2:1.5):1);
        const ids=new Set(ativos.map(x=>x[0]));
        const livre=x=>ids.has(x[1])&&x[2]>1;
        const orcamento=fim-1-original.filter(x=>!livre(x)).reduce((n,x)=>n+x[3],0);
        let dp=new Map([[0,{total:0,alvos:{}}]]);
        for(const x of ativos){
            const novo=new Map();
            for(const [c,prev] of dp)for(let r=1;r<=4;r++){
                const custo=c+2**r-2,total=prev.total+peso(x)*mult(r);
                if(custo<=orcamento&&(!novo.has(custo)||novo.get(custo).total<total))
                    novo.set(custo,{total,alvos:{...prev.alvos,[x[0]]:r}});
            }
            dp=novo;
        }
        const melhor=[...dp.values()].sort((a,b)=>b.total-a.total)[0];
        const atual={},rota=[];
        let saldo=0;
        for(let nv=2;nv<=fim;nv++){
            for(const x of original.filter(x=>x[0]===nv)){
                if(livre(x))saldo+=x[3];
                else {rota.push(x);atual[x[1]]=x[2];}
            }
            if(nv===fim)saldo=orcamento-rota.filter(livre).reduce((n,x)=>n+x[3],0);
            while(saldo>=2){
                const candidatos=ativos.filter(([id])=>atual[id]&&atual[id]<melhor.alvos[id]&&2**atual[id]<=saldo);
                const ganho=x=>{const n=atual[x[0]];return peso(x)*(mult(n+1)-mult(n))/2**n;};
                const x=candidatos.sort((a,b)=>ganho(b)-ganho(a))[0];
                if(!x)break;
                const id=x[0],custo=2**atual[id];
                saldo-=custo;rota.push([nv,id,++atual[id],custo,0]);
            }
        }
        return {rota,ativos,orcamento,total:melhor.total};
    }
    function referencia(cl,t,b,tipo){return b===1?planos[cl][t]:criarEspecial(cl,t,b,tipo);}
    // 3.43.44: estende a rota de Build 1 até o novo teto do Tier (T3 400, T4 600), preenchendo
    // os pontos restantes com as técnicas e passivas disponíveis, da maior contribuição de dano/peso para a menor.
    function estenderPlano(cl,t,fim,base){
        const rota=(base||planos[cl]?.[t]||[]).map(x=>x.slice());
        if(!rota.length)return rota;
        const fimBase=rota.reduce((m,x)=>Math.max(m,x[0]),1);
        const ranks={};for(const [,id,r] of rota)ranks[id]=Math.max(ranks[id]||0,r);
        const cand=(catalogo[cl]||[]).filter(x=>x[2]<=t);
        const peso=x=>x[5]?x[5]*(x[6]&1?1.5:1):({base:.5,crit:5,vida:1}[x[4]]||1);
        let saldo=Math.max(0,fimBase-1-rota.reduce((s,x)=>s+x[3],0));
        for(let nv=fimBase;nv<=fim;nv++){
            if(nv>fimBase)saldo++;
            for(;;){
                const opcoes=cand.filter(x=>x[3]<=nv&&(ranks[x[0]]||0)<4)
                    .map(x=>{const r=ranks[x[0]]||0;return{x,c:2**r,w:peso(x)*(1+.1*r)/(1-.05*r)};})
                    .filter(o=>o.c<=saldo).sort((a,b)=>b.w-a.w||a.c-b.c);
                if(!opcoes.length)break;
                const {x,c}=opcoes[0],id=x[0];
                saldo-=c;ranks[id]=(ranks[id]||0)+1;
                rota.push([nv,id,ranks[id],c,0]);
            }
        }
        return rota.sort((a,b)=>a[0]-b[0]);
    }
    if(planos.magico){for(const cl of Object.keys(planos)){
        if(!planos[cl][3])continue;
        const base3=planos[cl][3].map(x=>x.slice());
        planos[cl][3]=estenderPlano(cl,3,LIMITES_TIER[3],base3);
        planos[cl][4]=estenderPlano(cl,4,LIMITES_TIER[4],base3);
    }}

    const especiais=new Map();
    function rotaBuild(cl,t,b,tipo){
        if(!Object.hasOwn(planos,cl)||![1,2,3,4].includes(t)||![1,2,3].includes(b))return [];

        const chave=[cl,t,b,tipo==='pesca'&&b===2?1:0].join('/');
        if(!especiais.has(chave))especiais.set(chave,otimizar(cl,t,b,referencia(cl,t,b,tipo)).rota);
        return especiais.get(chave);
    }
    function resumoBuild(cl,t,nv,tipo){
        const b=tipo==='pvp'?3:['dg','pesca'].includes(tipo)?2:1,rota=rotaBuild(cl,t,b,tipo);
        const ate=rota.filter(x=>x[0]<=nv),ranks=Object.fromEntries(ate.map(x=>[x[1],x[2]]));
        const resumo={};
        for(const [,id,,pts] of ate){
            const aba=itens[id][1],nome=typeof aba==='string'?aba:'Luta';
            resumo[nome]=(resumo[nome]||0)+pts;
        }
        return {b,rota,ate,ranks,resumo,barra:barra(cl,t,nv,b===2?'dg':tipo,ranks).map(x=>x[1]),ouro:ate.reduce((s,x)=>s+x[4],0)};
    }

    const slot=modo=>modo==='joias'?2:modo==='pvp'?3:1;
    const q=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
    // 3.43.19: em Chefes + Upar a janela "Combate ao Chefe" fica aberta no campo e cobre os atalhos de pontos.
    // Se o atalho está coberto, dispara o clique direto nele; a ficha abre por cima (z 4640 > 950).
    function abrirAtalho(el){
        if(!el||typeof globalThis.VTAHK?.clique!=='function')return false;
        try{
            const r=el.getBoundingClientRect?.();
            const topo=r&&r.width>0&&r.height>0&&typeof document.elementFromPoint==='function'
                ? document.elementFromPoint(r.left+r.width/2,r.top+r.height/2):null;
            if(topo&&topo!==el&&!el.contains(topo)){
                topo.style.pointerEvents='none';
                setTimeout(()=>{if(topo.style.pointerEvents==='none')topo.style.pointerEvents='';},280);
            }
        }catch(_){}
        VTAHK.clique(el);return true;
    }
    function atributo(int,vel){
        if(!Number.isInteger(int)||int<0||!Number.isFinite(vel)||vel<1||vel>3)return null;
        // Com Fluxo 2 e Tempestade, 90 é uma estimativa. A ficha real prevalece.
        return vel>=3||int>=95?'Vitalidade':'Inteligência';
    }
    function gratuita(plano,nv,ranks,saldo,adiados){
        // Não gastar pontos de nenhuma compra anterior ainda pendente.
        for(const item of plano){
            const [lv,id,r,c]=item,atual=ranks[id]??0;
            if(lv>nv||atual>=r)continue;
            saldo-=c;
            if(saldo<0)return null;
            if(typeof itens[id][1]==='number'&&atual===r-1&&!adiados.has(id))return item;
        }
        return null;
    }
    function proxima(plano,nv,ranks){
        return plano.find(([lv,id,r])=>lv<=nv && (ranks[id]??0)<r);
    }
    // Em Upar, o farm automático de poções mantém modoBase 'upar' e atividade 'pocoes'.
    function pontoEmCampoUp(rt) {
        return rt.canAct('upar') || (rt.atividadeAtual?.() === 'pocoes' && rt.modoBase?.() === 'upar');
    }
    // A atividade efetiva inclui a Rotina. A permissão expira assim que o favorito tem prioridade.
    function campoDePontos(rt) {
        if (pontoEmCampoUp(rt)) return true;
        if (!rt.canAct('chefesXP') || rt.config.builds?.upar !== rt.buildNecessaria()) return false;
        const campo = rt.motores?.chefesXP;
        return !!campo?.permitido?.() && !campo.emChefeMapa?.() && !rt.emEncontro();
    }
    // Ao perder a janela de campo, só feche a ficha aberta pelo próprio ciclo.
    function janelaDoFarm(rt) {
        return pontoEmCampoUp(rt) || (rt.canAct('chefesXP') && !rt.emEncontro());
    }
    let ultimoHabDiag = '';
    function podeDistribuir(rt, modo = rt.config.presetFarm) {
        const diag = {
            modo, presetFarm: rt.config.presetFarm,
            lista: ['farm','skills','joias','pvp'].includes(modo),
            campo: campoDePontos(rt), atividade: rt.atividadeAtual?.(),
            canActUp: rt.canAct?.('upar'), emEncontro: rt.emEncontro?.(),
            buildNec: rt.buildNecessaria?.(), buildAtiva: rt.core?.buildAtiva?.(),
            bloqueado: rt.core?.bloqueado?.(),
        };
        const ok = diag.lista && diag.presetFarm === modo && diag.campo &&
            diag.buildNec === slot(modo) && diag.buildAtiva === slot(modo) && !diag.bloqueado;
        try {
            const s = JSON.stringify({ ok, ...diag });
            if (s !== ultimoHabDiag) { ultimoHabDiag = s; localStorage.setItem('vtHabDiag', s); }
        } catch (_) {}
        return ok;
    }
    function autorizado(rt,modo,t,abas,build){
        return podeDistribuir(rt,modo)&&build===String(slot(modo)-1)&&
            [1,2,3,4].includes(t)&&abas.length===4&&abas.every((a,i)=>a.nome===['I','II','III','IV'][i]&&a.lock===(i>=t));
    }
    const paginaFarm=()=>typeof unsafeWindow!=='undefined'?unsafeWindow:globalThis;
    const fichaFarm=()=>paginaFarm().ArcChar;
    function classeFarm(){
        const chave=fichaFarm()?.activeKey?.();
        const campo=q('#vtCampo')?.getAttribute('src')?.match(/[?&]classe=([a-z]+)(?:&|$)/)?.[1];
        const real=campo==='mago'?'magico':campo;
        if(chave&&real&&chave!==real)return null;
        return chave||real;
    }
    async function atributosFarm({rt,txt,visivel,espera,log,nivel},base){
        const sel='.rav-t[data-k="attr"]',btn=q(sel);
        if(!base()||!visivel(btn)||visivel(q('#rhbOverlay'))||visivel(q('#ricOverlay')))return false;
        const saldo=()=>{const p=txt(q('.ric-atrib .ric-rod')).match(/Pts\. rest\.:\s*(\d+)/);return p?+p[1]:null;};
        const ler=()=>{
            const dados=paginaFarm().arcUI?.charInfo?.();
            const corpo=q('#ricOverlay .ric-info')?.textContent||txt(q('#ricOverlay .ric-info'));
            const v=String(dados?.stats?.find(x=>x.id==='vc')?.v||corpo.match(/Vel\. de Conjuração\s*(\d+[.,]\d+[x×])/i)?.[1]||'').match(/(\d+[.,]\d+)[x×]/i);
            const i=dados?.attrs?.find(x=>x.nome==='Inteligência')?.v??corpo.match(/Inteligência\s*(\d+)/)?.[1];
            const p=txt(q('.ric-atrib .ric-rod')).match(/Pts\. rest\.:\s*(\d+)/);
            return {vel:v?Number(v[1].replace(',','.')):null,int:i==null?null:+i,pts:p?+p[1]:null};
        };
        const valida=()=>{
            const indice=fichaFarm()?.buildsOf?.()?.ativo;
            const hud=txt(q('.rcb-build b'));
            return base()&&rt.core.buildAtiva()===1&&(indice===0||hud==='1')&&(indice==null||indice===0)&&(!hud||hud==='1');
        };
        if(!valida()){log('Farm · sem confirmação da Build 1 para atributos');return false;}
        abrirAtalho(btn);
        let proprio=true,aplicou=false;   // 3.38.0: aberta por este ciclo desde o clique
        const row=nome=>all('.ric-atrib .ric-lin').find(e=>txt(e.querySelector('.ric-an'))===nome);
        const valor=nome=>txt(row(nome)?.querySelector('.ric-av b'));
        const extra=nome=>txt(row(nome)?.querySelector('.ric-av-mais'));
        const parar=motivo=>{log('Farm · atributos · '+motivo);return false;};
        try{
            await espera(450);
            if(!visivel(q('.ric-atrib'))||!q('.ric-atrib .ric-ok')?.disabled)return parar('janela indisponível ou edição pendente');
            for(let lote=0;lote<4;lote++){
                const s=ler(),nome=atributo(s.int,s.vel);
                if(s.pts===0)break;
                if(!valida()||!nome||!s.pts||!q('.ric-atrib .ric-ok')?.disabled)return parar('ficha ou saldo não confirmado');
                const limite=nome==='Inteligência'?Math.min(95-s.int,Math.ceil((3-s.vel)/.02-1e-6)):25;
                const qtd=Math.min(25,s.pts,limite),inicio=valor(nome);
                if(!/^\d+$/.test(inicio)||extra(nome)||qtd<1)return parar('valor inicial inválido');
                for(let k=1;k<=qtd;k++){
                    const mais=row(nome)?.querySelector('.ric-mais');
                    if(!valida()||!visivel(mais)||mais.disabled||saldo()!==s.pts-k+1)return parar('saldo mudou ou comando interrompido');
                    VTAHK.clique(mais);await espera(55);
                    if(saldo()!==s.pts-k||valor(nome)!==inicio||extra(nome)!=='+'+k)return parar('prévia divergente em '+nome);
                }
                const ok=q('.ric-atrib .ric-ok');
                if(!valida()||!visivel(ok)||ok.disabled||txt(ok)!=='Confirmar (+'+qtd+')'||extra(nome)!=='+'+qtd||saldo()!==s.pts-qtd)return parar('total divergente');
                VTAHK.clique(ok);await espera(350);
                if(!base()||valor(nome)!==String(+inicio+qtd)||extra(nome)||saldo()!==s.pts-qtd)return parar('aguardando atualização da ficha');
                aplicou=true;log('Farm · Nv '+nivel()+' · +'+qtd+' '+nome+' · restam '+(s.pts-qtd));
            }
            return aplicou;
        }finally{
            // 3.38.0: fecha a ficha que o próprio ciclo abriu mesmo após captcha, pausa ou perda do campo;
            // antes ela ficava aberta e bloqueava toda distribuição seguinte.
            if((proprio||q('.ric-atrib .ric-ok')?.disabled)&&!visivel(q('#cfmBox'))&&visivel(q('.ric-info .ric-x'))){
                VTAHK.clique(q('.ric-info .ric-x'));
                if(janelaDoFarm(rt))await espera(250);
            }
        }
    }
    let reserva=null,habAbertaPeloFarm=false;
    async function executar(params){
        const {rt,txt,visivel,espera,log,abrirAba,nivel,tier}=params;
        const modo=rt.config.presetFarm,b=slot(modo);
        if(!['farm','skills','joias','pvp'].includes(modo))return false;
        // 3.38.0: sobra de um ciclo interrompido (captcha, pausa): fecha a janela de habilidades que o farm abriu.
        if(habAbertaPeloFarm){
            habAbertaPeloFarm=false;
            if(!visivel(q('#cfmBox'))&&visivel(q('#rhbOverlay'))){VTAHK.clique(q('.rhb-x'));return false;}
        }
        const cl=classeFarm(),nv=nivel(),pl=planos[cl];
        const permitido=()=>podeDistribuir(rt,modo)&&classeFarm()===cl&&nivel()===nv&&(fichaFarm()?.buildsOf?.()?.ativo??b-1)===b-1;
        const base=()=>permitido()&&!visivel(q('#cfmBox'));
        if(!Object.hasOwn(planos,cl)||!pl||!nv||!base()||visivel(q('#rhbOverlay'))||visivel(q('#ricOverlay'))){
            try{localStorage.setItem('vtHabExec',JSON.stringify({bloqueio:'guard',cl,nv,pl:!!pl,base:base(),rhb:visivel(q('#rhbOverlay')),ric:visivel(q('#ricOverlay'))}));}catch(_){}
            return false;
        }
        const aplicou=modo==='farm'&&await atributosFarm(params,base);
        const attr=q('.rav-t[data-k="attr"]'),skill=q('.rav-t[data-k="skill"]');
        if(!base()||!visivel(skill)||visivel(q('#ricOverlay')))return aplicou;
        const chave=[cl,nv,modo,txt(attr),txt(skill)].join('|');
        if(reserva?.chave===chave&&Date.now()-reserva.em<180000)return aplicou;
        abrirAtalho(skill);habAbertaPeloFarm=true;
        try {
            await espera(650);
            const t=fichaFarm()?.heroTier?.()??tier(),plano=rotaBuild(cl,t,b);
            const ok=()=>base()&&visivel(q('#rhbOverlay'))&&autorizado(rt,modo,t,all('.rhb-aba').slice(0,4).map(a=>({nome:txt(a.querySelector?.('.rhb-los-n')||a),lock:a.classList.contains('is-lock')})),q('.rhb-build.is-on')?.dataset.i);
            const linha=id=>q('[data-rhbid="'+id+'"]');
            const rank=id=>{const m=txt(linha(id)?.querySelector('.rhb-lv,.rmm-lv')).match(/^(\d+)\s*\/\s*[15]$/);return m?+m[1]:null};
            const pontos=()=>{const s=txt(q('.rhb-pts b'));return /^\d+$/.test(s)?+s:null};
            const aba=a=>abrirAba(typeof a==='number'?[null,/^I$/,/^II$/,/^III$/,/^IV$/][a]:new RegExp(a));
            const aviso=m=>log(('Build '+b)+' · '+cl+' T'+t+' Nv '+nv+' · '+m);
            let alterou=aplicou;
            if(!plano.length||!ok()){aviso('janela, tier ou build não confirmados');return alterou;}
            const ranks={};
            if(pontos()>0){
                const ids=[...new Set(plano.filter(x=>x[0]<=nv).map(x=>x[1]))];
                if(b===2&&nv>=10)for(const [id,[,arvore]] of Object.entries(itens))if(arvore==='Pescador')ids.push(id);
                const api=fichaFarm();
                for(const id of ids){
                    const l=typeof itens[id][1]==='number'?api?.skillLevelOf?.(id):api?.masteryLevelOf?.(id);
                    if(Number.isInteger(l)&&l>=0&&l<=5)ranks[id]=l;
                }
                // 3.43.45: Build 2 sobe Joalheiro E Pescador (antes Pescador suspendia Joalheiro).
                const faltam=ids.filter(id=>ranks[id]===undefined);
                for(const a of new Set(faltam.map(id=>itens[id][1]))){
                    if(!ok()||!await aba(a)||!ok())return alterou;
                    for(const id of faltam.filter(x=>itens[x][1]===a)){
                        ranks[id]=rank(id);
                        if(ranks[id]===null){aviso('rank não identificado · '+itens[id][0]);return alterou;}
                    }
                }
                // Cada verificação recomeça pela primeira compra pendente.
                let semOuro=false;
                const adiados=new Set();
                for(let i=0;i<12&&ok()&&pontos()>0;){
                    const item=semOuro?gratuita(plano,nv,ranks,pontos(),adiados):proxima(plano,nv,ranks);
                    if(!item&&semOuro){reserva={chave,em:Date.now()};aviso('sem outra habilidade gratuita confirmada · prioridades preservadas');break;}
                    if(!item){reserva={chave,em:Date.now()};aviso('reservando '+pontos()+' ponto(s) para o próximo nível de compra');break;}
                    const [,id,r,c,g]=item,[nome,a]=itens[id];
                    const msg=nome+' R'+r+' · '+c+' pt'+(g?' · '+g+' ouro':'');
                    if(pontos()<c){reserva={chave,em:Date.now()};aviso('próxima compra · '+msg);break;}
                    if(!ok()||!await aba(a)||!ok()||rank(id)!==r-1){aviso('aba ou rank divergente · '+msg);return alterou;}
                    const botao=linha(id)?.querySelector('.rhb-mais'),antes=pontos();
                    // 3.38.0: o caminho sem ouro vale em todos os presets (antes só no farm).
                    if(visivel(botao)&&botao.disabled&&/^Ouro insuficiente/i.test(botao.title)){
                        if(!semOuro)aviso('falta ouro · '+msg+' · buscando habilidades gratuitas');
                        semOuro=true;adiados.add(id);continue;
                    }
                    if(semOuro){
                        const preco=globalThis.ARCPrepararBuild?.custoBotao(botao?.title);
                        if(!visivel(botao)||botao.disabled||preco?.ouro!==0||preco.pontos!==c){adiados.add(id);continue;}
                    }
                    if(!visivel(botao)||botao.disabled||antes===null||antes<c){reserva={chave,em:Date.now()};aviso('aguardando saldo ou liberação · '+msg);break;}
                    const titulo=botao.title,custo=titulo.match(/custa\s*(\d+)\s*(?:pt|ponto)/i);
                    if(custo&&+custo[1]!==c){aviso('custo divergente · '+msg);break;}
                    if(!ok())return false;
                    i++;VTAHK.clique(botao);await espera(600);
                    if(visivel(q('#cfmBox'))){
                        const box=q('#cfmBox'),preparo=globalThis.ARCPrepararBuild;
                        const preco=preparo?.custoBotao(titulo);
                        // 3.38.0: confirma os dois avisos conhecidos (ouro e rank máximo) em todos os presets, conferindo
                        // a build do preset. Antes só o farm confirmava e nos outros a caixa ficava aberta para sempre.
                        const sim=!semOuro&&preco?.pontos===c&&(typeof a==='number'||preco.ouro===g)&&preparo.confirma(box,nome,r,c,typeof a==='string');
                        if(!sim||!visivel(sim)||!permitido()||pontos()!==antes||rank(id)!==r-1||q('.rhb-build.is-on')?.dataset.i!==String(b-1)){
                            const nao=box.querySelector('#cfmNo');
                            if(visivel(nao))VTAHK.clique(nao);
                            aviso('confirmação recusada · '+msg);return true;
                        }
                        VTAHK.clique(sim);await espera(550);
                    }
                    if(!ok()||pontos()!==antes-c||rank(id)!==r){aviso('compra não confirmada · '+msg);return true;}
                    alterou=true;ranks[id]=r;aviso('comprado · '+msg);
                }
            }
            return alterou;
        }finally{
            if(!visivel(q('#cfmBox'))&&visivel(q('#rhbOverlay'))&&(habAbertaPeloFarm||(janelaDoFarm(rt)&&classeFarm()===cl))){
                VTAHK.clique(q('.rhb-x'));habAbertaPeloFarm=false;
                if(janelaDoFarm(rt))await espera(350);
            }
        }
    }
    // ===================== 3.43.44: BARRA DE SKILLS (preset, conferência e ajuste automático) =====================
    const BARRA_PREFS_KEY='arcBarraCfgV1';
    function lerPrefsBarra(){try{return Object.assign({auto:true,ligar:true,objetivo:'auto'},JSON.parse(localStorage.getItem(BARRA_PREFS_KEY)||'{}'));}catch{return{auto:true,ligar:true,objetivo:'auto'};}}
    // 3.44.3: migracao unica — antes, aplicar preset na aba Builds salvava o objetivo (ex.: dg) como
    // preferencia global da barra e o Upar acabava reorganizando a barra para DG ao iniciar.
    try{
        if(typeof localStorage!=='undefined' && !localStorage.getItem('arcBarraCfgAutoV1')){
            const p=lerPrefsBarra();
            if(p.objetivo!=='auto'){ p.objetivo='auto'; localStorage.setItem(BARRA_PREFS_KEY,JSON.stringify(p)); }
            localStorage.setItem('arcBarraCfgAutoV1','1');
        }
    }catch(_){}
    function salvarPrefsBarra(p){try{const v=Object.assign(lerPrefsBarra(),p);localStorage.setItem(BARRA_PREFS_KEY,JSON.stringify(v));return v;}catch{return lerPrefsBarra();}}
    function teclasBarra(){
        const chaves=['4','5','6','7','Q','E','Z','X'];
        const dom=[...document.querySelectorAll('button.rcb-sk')].map(b=>{const k=(b.querySelector('.rcb-k')?.innerText||b.querySelector('.rcb-k')?.textContent||'').trim();return (k|| (b.innerText||b.textContent||'').trim().split(/\s+/).pop()||'').toUpperCase();});
        for(let i=0;i<Math.min(dom.length,8);i++)if(dom[i])chaves[i]=dom[i];
        return chaves;
    }
    function barraIds(cl,t,nv,tipo){
        const b=tipo==='pvp'?3:['dg','pesca'].includes(tipo)?2:1;
        const rota=rotaBuild(cl,t,b,tipo),ate=rota.filter(x=>x[0]<=nv),ranks=Object.fromEntries(ate.map(x=>[x[1],x[2]]));
        return barra(cl,t,nv,b===2?'dg':tipo,ranks).map(x=>x[0]);
    }
    function objetivoBarraAtual(rt,cl,t,nv,tipo){
        if(['farm','boss','dg','pvp'].includes(tipo))return tipo;
        const ativo=rt?.core?.buildAtiva?.()??(rt?.config?.presetFarm==='joias'?2:rt?.config?.presetFarm==='pvp'?3:1);
        if(ativo===3)return 'pvp';
        if(ativo===2)return 'dg';
        const modo=rt?.atividadeAtual?.()||rt?.modoBase?.()||'';
        return ['globais','chefesXP','mapa','chefesMineracao','chefesPesca','evento'].includes(modo)?'boss':'farm';
    }
    function nomesBarra(ids,teclas){return ids.map((id,i)=>(teclas[i]||i+1)+':'+(itens[id]?.[0]||id));}
    // 3.44.0: a HUD do jogo usa a ordem visual das teclas [4,5,6,7,Q,E,Z,X], mas ArcChar.vtBarraOf()
    // devolve os 8 slots na ordem interna bO [Q,E,4,5,6,7,Z,X]. Sem converter, o ajuste fisico
    // colocava o buff na tecla errada e a conferencia dava "OK" numa barra fora de ordem.
    function barraVisual(AC){
        const I=(AC?.vtBarraOf?.()||[]).slice(0,8);
        while(I.length<8)I.push(null);
        return [I[2],I[3],I[4],I[5],I[0],I[1],I[6],I[7]];
    }
    function barraInterna(V){
        const v=V.slice(0,8);while(v.length<8)v.push(null);
        return [v[4],v[5],v[0],v[1],v[2],v[3],v[6],v[7]];
    }
    // 3.44.0: organiza a barra de skills com cliques fisicos na HUD (mesma UI que o Upar avulso usa),
    // sem chamar AC.setVtBarra() direto no jogo. Retorna true se terminou sem erro.
    const esperaBarra = ms => new Promise(r => setTimeout(r, ms));
    function idDoBotaoBarra(b){
        try{
            if(!b||b.classList?.contains('vazio'))return '';
            const src=b.querySelector?.('img')?.getAttribute?.('src')||'';
            return src.split('?')[0].split('/').pop().replace(/\.png$/,'');
        }catch(_){return '';}
    }
    async function aplicarBarraFisica(recomendada){
        const A=globalThis.VTAHK;
        if(typeof A?.clique!=='function'||typeof document==='undefined')return false;
        const slots=()=>Array.from(document.querySelectorAll('button.rcb-sk'));
        if(slots().length<1)return false;
        // 3.44.0: janela de Equipamento/Inventario aberta cobre os slots da barra; fecha antes pelo X fisico.
        const riv=document.querySelector('#rivOverlay');
        if(riv&&riv.offsetParent){
            const xr=riv.querySelector('.riv-x');
            if(xr&&xr.offsetParent){await A.clique(xr);await esperaBarra(350);}
            else {riv.style.pointerEvents='none';setTimeout(()=>{try{riv.style.pointerEvents='';}catch(_){}},20000);}
        }
        const esperar=typeof A.aguardar==='function'?A.aguardar:(f,ms)=>new Promise(r=>setTimeout(()=>r(!!f()),ms));
        // 1) limpa os espacos ocupados pelo menu de contexto -> Retirar (com retentativa)
        const removerSlot=async(i)=>{
            for(let t=0;t<2;t++){
                const b=slots()[i]; if(!b||!idDoBotaoBarra(b))return true;
                if(typeof A.menuContexto==='function')await A.menuContexto(b);
                await esperar(()=>{const x=document.querySelector('.rcbp-tira');return x&&x.offsetParent;},700);
                const tira=document.querySelector('.rcbp-tira');
                if(!tira){await esperaBarra(150);continue;}
                await A.clique(tira);
                await esperar(()=>!idDoBotaoBarra(slots()[i]),800);
                await esperar(()=>{const ic=document.querySelector('.rcbp-ico');return !ic||!ic.offsetParent;},500);
                if(!idDoBotaoBarra(slots()[i]))return true;
                await esperaBarra(120);
            }
            return !idDoBotaoBarra(slots()[i]);
        };
        for(let i=0;i<8;i++){
            if(!slots()[i])break;
            if(!idDoBotaoBarra(slots()[i]))continue;
            await removerSlot(i);
        }
        // 2) preenche na ordem recomendada; aguarda o seletor fechar antes de ir ao proximo slot
        for(let i=0;i<recomendada.length;i++){
            const id=recomendada[i],b=slots()[i]; if(!b)return false;
            let posto=false;
            for(let tent=0;tent<2&&!posto;tent++){
                if(idDoBotaoBarra(slots()[i])!==id){
                    await A.clique(slots()[i]);
                    await esperar(()=>{const ic=document.querySelector('.rcbp-ico');return ic&&ic.offsetParent;},700);
                    const ico=Array.from(document.querySelectorAll('.rcbp-ico')).find(x=>idDoBotaoBarra(x)===id);
                    if(!ico){try{if(typeof A.tecla==='function')await A.tecla('Escape','Escape');}catch(_){}await esperaBarra(150);continue;}
                    await A.clique(ico);
                    await esperar(()=>idDoBotaoBarra(slots()[i])===id,800);
                    await esperar(()=>{const ic=document.querySelector('.rcbp-ico');return !ic||!ic.offsetParent;},700);
                    await esperaBarra(120);
                }
                posto=idDoBotaoBarra(slots()[i])===id;
            }
            if(!posto)return false;
        }
        return true;
    }
    async function conferirBarra({cl,t,nv,tipo,auto=false,rt,log=()=>{}}={}){
        const AC=paginaFarm().ArcChar;
        if(!AC?.vtBarraOf||!cl||!t||!nv)return {ok:false,erro:'ficha do jogo indisponível',aplicada:false,texto:'Barra de skills: ficha do jogo indisponível.'};
        const alvoTipo=objetivoBarraAtual(rt,cl,t,nv,tipo);
        const teclas=teclasBarra();
        const todas=barraIds(cl,t,nv,alvoTipo);
        const aprendidas=new Set((AC.vtTecnicas?.()||[]).filter(s=>AC.skillLevelOf?.(s.id)>0).map(s=>s.id));
        const recomendada=todas.filter(id=>aprendidas.has(id)).slice(0,8);
        const atual=barraVisual(AC).filter(Boolean);
        const igual=atual.length===recomendada.length&&atual.every((id,i)=>id===recomendada[i]);
        let aplicada=false;
        if(!igual&&auto){
            // 3.44.2: somente pela ponte AHK na HUD; sem setVtBarra direto nem fallback.
            if(typeof globalThis.VTAHK?.clique==='function'&&typeof document!=='undefined'&&document.querySelectorAll?.('button.rcb-sk').length){
                try{aplicada=await aplicarBarraFisica(recomendada);}catch(e){aplicada=false;}
            }
        }
        const agora=barraVisual(AC).filter(Boolean);
        const okAgora=agora.length===recomendada.length&&agora.every((id,i)=>id===recomendada[i]);
        const lista=nomesBarra(recomendada,teclas).join(' · ');
        const txt=okAgora
            ? ((aplicada?'Barra ajustada (':'Barra de skills OK (')+alvoTipo+'): '+lista)
            : 'Barra fora do preset ('+alvoTipo+'). Ordem recomendada: '+lista+' | Atual: '+(agora.length?nomesBarra(agora,teclas).join(' · '):'vazia');
        try{log(txt);}catch(e){}
        return {ok:okAgora,igual,aplicada,tipo:alvoTipo,atual:agora,recomendada,teclas,texto:txt,cl,t,nv};
    }
    async function conferirBarraAoIniciar(rt,log){
        try{
            const prefs=lerPrefsBarra();if(!prefs.ligar)return null;
            const AC=paginaFarm().ArcChar,cl=AC?.activeKey?.(),t=AC?.heroTier?.(),nv=AC?.get?.()?.level;
            if(!cl||!t||!nv)return null;
            const tipo=prefs.objetivo&&prefs.objetivo!=='auto'?prefs.objetivo:undefined;
            return await conferirBarra({cl,t,nv,tipo,auto:prefs.auto!==false,rt,log});
        }catch(e){return null;}
    }
    return {planos,itens,podeDistribuir,atributo,gratuita,proxima,autorizado,executar,nomes,rotaBuild,resumoBuild,catalogo,referencia,otimizar,
        barraIds,teclasBarra,lerPrefsBarra,salvarPrefsBarra,conferirBarra,conferirBarraAoIniciar};
});

