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

export interface AtualizarRestauranteDTO {
    nomeRestaurante: string;
    tipo: TipoRestaurante;
};

export interface ListaRestauranteDTO {
    id: number;
    nomeRestaurante: string;
    tipo: TipoRestaurante;
    criadoEm: Date;
    papel: PapelAssociacao;
};

export interface RestauranteDTO {
    id: number;
    nomeRestaurante: string;
    tipo: TipoRestaurante;
    criadoEm: Date;
    papel: PapelAssociacao;
};