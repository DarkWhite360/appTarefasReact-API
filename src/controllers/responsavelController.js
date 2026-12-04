const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const { Responsavel, Tarefa } = require("../models");


exports.listarResponsaveis = async (req, res) => {
    try {
        const responsaveis = await Responsavel.findAll({
            include: [
                {
                    model: Tarefa,
                    as: 'tarefas'
                }
            ],
            attributes: { exclude: ['senha'] }
        });
        if (responsaveis.length > 0) {
            return res.status(200).json(responsaveis);
        }
        return res.status(404).json({
            "mensagem": "Nenhum responsável encontrado"
        });
    } catch (error) {
        return res.status(500).json({
            mensagem: "Erro interno do servidor",
            erro: error.message
        });
    }
}

exports.buscarPorId = async (req, res) => {
    try {
        const responsavel = await Responsavel.findByPk(req.params.id, {
            include: [{ model: Tarefa, as: "tarefas" }],
            attributes: { exclude: ["senha"] }
        });
        if (!responsavel) {
            return res.status(404).json({ mensagem: "Responsável não encontrado." });
        }
        return res.status(200).json(responsavel);
    } catch (error) {
        return res.status(500).json({
            mensagem: "Erro interno do servidor",
            erro: error.message
        });
    }
}

exports.criarResponsavel = async (req, res) => {
    try {
        const { nome, email, telefone, senha, foto, cargo, status, departamento } = req.body;

        if (!nome || !email || !senha) {
            return res.status(400).json({
                mensagem: "Os campos 'nome', 'email', 'senha', são obrigatórios."
            });
        }

        const emailNormalizado = email.trim().toLowerCase();

        const responsavelExistente = await Responsavel.findOne({
            where: { email: emailNormalizado }
        });

        if (responsavelExistente) {
            return res.status(409).json({
                mensagem: "Este e-mail já está cadastrado!"
            });
        }

        const salto = await bcrypt.genSalt(10);
        const senhaHash = await bcrypt.hash(senha, salto)

        const novoResponsavel = await Responsavel.create({
            nome,
            email: emailNormalizado,
            telefone: telefone || null,
            senha: senhaHash,
            foto: foto || null,
            cargo: cargo || null,
            status: status || null,
            departamento: departamento || null
        });

        novoResponsavel.senha = undefined;
        return res.status(201).json({
            mensagem: "Responsável criado com sucesso!",
            responsavel: novoResponsavel
        });

    } catch (error) {
        console.error('Erro ao criar responsável:', error);
        return res.status(500).json({ mensagem: "Erro interno do servidor", erro: error.message });
    }
}

exports.atualizarResponsavel = async (req, res) => {
    try {
        const responsavel = await Responsavel.findByPk(req.params.id);
        if (!responsavel) {
            return res.status(404).json({ mensagem: "Responsável não encontrado." });
        }

        const dados = { ...req.body };
        if (dados.senha) {
            dados.senha = await bcrypt.hash(dados.senha, 10);
        } else {
            delete dados.senha;
        }

        await responsavel.update(dados);
        responsavel.senha = undefined;

        return res.status(200).json({ mensagem: "Responsável atualizado com sucesso!", responsavel });
    } catch (error) {
        return res.status(500).json({
            mensagem: "Erro interno do servidor",
            erro: error.message
        });
    }
};

exports.deletarResponsavel = async (req, res) => {
    try {

        const responsavel = await Responsavel.findByPk(req.params.id, {
            include: [{
                model: Tarefa,
                as: "tarefas"
            }]
        });

        if (!responsavel) {
            return res.status(404).json({
                mensagem: "Responsável não encontrado."
            });
        }

        if (responsavel.tarefas && responsavel.tarefas.length > 0) {
            return res.status(409).json({
                mensagem: "Não é possível excluir este responsável, pois existem tarefas vinculadas a ele."
            });
        }

        await responsavel.destroy();

        return res.status(200).json({
            mensagem: "Responsável excluído com sucesso!"
        });

    } catch (error) {

        console.error("Erro ao excluir responsável:", error);

        return res.status(500).json({
            mensagem: "Erro interno do servidor.",
            erro: error.message
        });
    }
};


exports.login = async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (!email || !senha) {
            return res.status(400).json({
                mensagem: "Os campos 'email' e 'senha' são obrigatórios!"
            })
        }
        const responsavel = await Responsavel.findOne({ where: { email } });

        if (!responsavel) {
            return res.status(404).json({
                mensagem: "E-mail não cadastrado!"
            })
        }
        const senhaValida = await bcrypt.compare(senha, responsavel.senha);

        if (!senhaValida) {
            return res.status(404).json({
                mensagem: "Senha incorreta!!"
            })
        }
        responsavel.senha = undefined;

        /*---------------------GERAÇÃO DE TOKEN-------------------------------*/

        const payload = {
            id: responsavel.id,
            nome: responsavel.nome,
            email: responsavel.email,

        }

        const segredo = process.env.JWT_SECRET;

        const opcao = {
            expiresIn: process.env.JWT_EXPIRES_IN,
        }

        const token = jwt.sign(payload, segredo, opcao);

        return res.status(201).json({
            mensagem: "Login realizado com sucesso!",
            responsavel: responsavel,
            token: token
        });

    } catch (error) {
        console.error('Erro ao criar responsável:', error);
        return res.status(500).json({ mensagem: "Erro interno do servidor", erro: error.message });
    }
};