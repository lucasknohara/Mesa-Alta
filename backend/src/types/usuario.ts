export interface CadastroUsuarioDTO {
    nome: string;
    email: string;
    telefone: string;
    senha: string;
};

export interface LoginUsuarioDTO {
    email: string;
    senha: string;
};