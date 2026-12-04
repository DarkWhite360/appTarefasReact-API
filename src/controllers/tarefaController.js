const { Responsavel, Tarefa } = require("../models");

exports.listarTarefas = async (req, res) => {
    try {
        const tarefas = await Tarefa.findAll({
            include: [
                {
                    model: Responsavel,
                    as: 'responsavel'
                }
            ],
        });

        if (tarefas.length > 0) {
            return res.status(200).json(tarefas);
        }
        return res.status(404).json({
            "mensagem": "Nenhuma tarefa encontrada"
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
        const id = Number(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({
                mensagem: "O campo id, precisa ser numérico."
            })
        }
        const tarefa = await Tarefa.findByPk(id, {
            include: [{
                model: Responsavel,
                as: 'responsavel'
            }]
        });
        if (tarefa) {
            return res.status(200).json({
                idBusca: id,
                tarefa
            })
        } else {
            return res.status(404).json({
                idBusca: id,
                mensagem: "Registro não encontrada"
            })
        }
    } catch (error) {
        return res.status(500).json({
            mensagem: "Erro interno do servidor",
            erro: error.message
        })
    }
}

exports.cadastrarTarefa = async (req, res) => {


    try {
        const { titulo, descricao, observacao, preco, prioridade, dataLimite, status, id_responsavel } = req.body;
        console.log(titulo, descricao, prioridade, id_responsavel, status)

        if (!titulo || !descricao || !prioridade || !id_responsavel) {
            return res.status(400).json({
                mensagem: "Os campos [titulo, descricao, prioridade e responsável] são obrigatórios",
            })
        }

        if (id_responsavel) {
            const responsavelExiste = await Responsavel.findByPk(id_responsavel);

            if (!responsavelExiste) {
                return res.status(404).json({
                    mensagem: "Responsavel não cadastrado",
                })
            }
        }

        const novaTarefa = await Tarefa.create(req.body);

        const tarefaCriada = await Tarefa.findByPk(novaTarefa.id, {
            include: [
                {
                    model: Responsavel,
                    as: 'responsavel',
                    attributes: { exclude: ['senha'] }
                }
            ]
        });
        return res.status(201).json({
            mensagem: "Tarefa criada com sucesso!!!",
            tarefa: tarefaCriada
        })



    } catch (error) {
        return res.status(500).json({
            mensagem: "Erro ao criar tarefa",
            erro: error.message
        })
    }
}

exports.atualizarTarefa = async (req, res) => {
    try {

        const id = Number(req.params.id);

        if (isNaN(id)) {
            return res.status(400).json({
                mensagem: "O ID da tarefa precisa ser numérico."
            });
        }

        const tarefa = await Tarefa.findByPk(id);

        if (!tarefa) {
            return res.status(404).json({
                mensagem: "Tarefa não encontrada."
            });
        }

        const {
            titulo,
            descricao,
            observacao,
            preco,
            prioridade,
            dataLimite,
            status,
            id_responsavel
        } = req.body;


        if (!titulo || !descricao || !prioridade) {
            return res.status(400).json({
                mensagem: "Título, descrição e prioridade são obrigatórios."
            });
        }


        if (id_responsavel) {
            const responsavelExiste = await Responsavel.findByPk(
                id_responsavel
            );

            if (!responsavelExiste) {
                return res.status(404).json({
                    mensagem: "Responsável não cadastrado."
                });
            }
        }


        await tarefa.update({
            titulo,
            descricao,
            observacao,
            preco: preco ?? 0,
            prioridade,
            dataLimite: dataLimite || null,
            status,
            id_responsavel: id_responsavel || null
        });


        const atualizada = await Tarefa.findByPk(id, {
            include: [{
                model: Responsavel,
                as: "responsavel",
                attributes: { exclude: ["senha"] }
            }]
        });

        return res.status(200).json({
            mensagem: "Tarefa atualizada com sucesso!",
            tarefa: atualizada
        });

    } catch (error) {

        console.error("Erro ao atualizar tarefa:", error);

        return res.status(500).json({
            mensagem: "Erro interno ao atualizar tarefa.",
            erro: error.message
        });
    }
};

exports.deletarTarefa = async (req, res) => {
    try {
        const tarefa = await Tarefa.findByPk(req.params.id);
        if (!tarefa) {
            return res.status(404).json({ mensagem: "Tarefa não encontrada." });
        }
        await tarefa.destroy();
        return res.status(200).json({ mensagem: "Tarefa excluída com sucesso!" });
    } catch (error) {
        console.error("Erro ao excluir tarefa:", error);

        return res.status(500).json({
            mensagem: "Erro interno ao excluir tarefa.",
            erro: error.message
        });
    }
};


