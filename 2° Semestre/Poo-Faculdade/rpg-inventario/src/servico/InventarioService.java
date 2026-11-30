package servico;

import modelo.Item;
import modelo.TipoItem;
import persistencia.InventarioRepositorio;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

/**
 * Regras do CRUD. Mantém a lista em memória e salva no arquivo a cada alteração.
 * Se o salvamento falhar, a alteração é desfeita e o IOException é repassado,
 * assim a tela nunca mostra algo que não está no arquivo.
 *
 * Não tem nenhum código de interface gráfica: só a camada gui conversa com o usuário.
 */
public class InventarioService {

    private final InventarioRepositorio repositorio;
    private final List<Item> itens;
    private final int linhasIgnoradas;
    private int proximoId = 1;

    public InventarioService(InventarioRepositorio repositorio) throws IOException {
        this.repositorio = repositorio;
        InventarioRepositorio.Resultado lido = repositorio.carregar();
        this.itens = new ArrayList<>(lido.itens());
        this.linhasIgnoradas = lido.linhasIgnoradas();
        for (Item i : itens) {
            proximoId = Math.max(proximoId, i.getId() + 1);
        }
    }

    /** Quantidade de linhas do arquivo que estavam inválidas e foram descartadas ao carregar. */
    public int getLinhasIgnoradas() {
        return linhasIgnoradas;
    }

    // CREATE
    public Item adicionar(TipoItem tipo, String nome, double peso, int valor, int atributo, boolean raro)
            throws IOException {
        Item novo = tipo.criar(proximoId, nome, peso, valor, atributo, raro); // valida os dados
        itens.add(novo);
        try {
            repositorio.salvar(itens);
        } catch (IOException e) {
            itens.remove(novo);
            throw e;
        }
        proximoId++; // o id só é consumido se o item foi realmente salvo
        return novo;
    }

    // READ
    public List<Item> listar() {
        return Collections.unmodifiableList(itens);
    }

    public Optional<Item> buscarPorId(int id) {
        return itens.stream().filter(i -> i.getId() == id).findFirst();
    }

    // UPDATE (o tipo e o id do item não mudam)
    public void atualizar(int id, String nome, double peso, int valor, int atributo, boolean raro)
            throws IOException {
        int indice = indiceDe(id);
        Item antigo = itens.get(indice);
        // Cria um item novo já validado: se algum campo for inválido, nada foi alterado.
        Item atualizado = antigo.getTipo().criar(id, nome, peso, valor, atributo, raro);
        itens.set(indice, atualizado);
        try {
            repositorio.salvar(itens);
        } catch (IOException e) {
            itens.set(indice, antigo);
            throw e;
        }
    }

    // DELETE
    public void remover(int id) throws IOException {
        int indice = indiceDe(id);
        Item removido = itens.remove(indice);
        try {
            repositorio.salvar(itens);
        } catch (IOException e) {
            itens.add(indice, removido);
            throw e;
        }
    }

    // Totais exibidos na barra de status
    public double pesoTotal() {
        double total = 0;
        for (Item i : itens) {
            total += i.getPeso();
        }
        return total;
    }

    public long valorTotal() {
        long total = 0;
        for (Item i : itens) {
            total += i.getValor();
        }
        return total;
    }

    private int indiceDe(int id) {
        for (int i = 0; i < itens.size(); i++) {
            if (itens.get(i).getId() == id) {
                return i;
            }
        }
        throw new IllegalArgumentException("Item não encontrado (ID " + id + ").");
    }
}
