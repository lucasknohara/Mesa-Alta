export type TipoRestaurante = 
    | "RESTAURANTE"
    | "HAMBURGUERIA"
    | "LANCHONETE"
    | "PIZZARIA"
    | "MARMITARIA"
;

export type PapelAssociacao = 
    | "DONO"
    | "FUNCIONARIO"
;

export interface CriarRestauranteDTO {
    nomeRestaurante: string;
    tipo: TipoRestaurante;
};