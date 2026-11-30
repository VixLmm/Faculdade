package persistencia;

import modelo.Item;
import modelo.TipoItem;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Lê e grava o inventário em um arquivo CSV (separador ';', UTF-8).
 *
 * Formato:  tipo;id;nome;peso;valor;atributo;raro
 * Exemplo:  ARMA;1;Espada Longa;3.5;150;25;true
 */
public class InventarioRepositorio {

    private static final String CABECALHO = "tipo;id;nome;peso;valor;atributo;raro";

    /** Resultado da leitura: itens válidos e quantas linhas foram descartadas por estarem inválidas. */
    public record Resultado(List<Item> itens, int linhasIgnoradas) {
    }

    private final Path arquivo;

    public InventarioRepositorio(Path arquivo) {
        this.arquivo = arquivo.toAbsolutePath();
    }

    public Path getArquivo() {
        return arquivo;
    }

    public Resultado carregar() throws IOException {
        List<Item> itens = new ArrayList<>();
        if (!Files.exists(arquivo)) {
            return new Resultado(itens, 0);
        }

        List<String> linhas = Files.readAllLines(arquivo, StandardCharsets.UTF_8);
        Set<Integer> idsVistos = new HashSet<>();
        int ignoradas = 0;

        for (int i = 0; i < linhas.size(); i++) {
            String linha = linhas.get(i);
            if (i == 0 && linha.startsWith("﻿")) {
                linha = linha.substring(1); // remove BOM, comum em arquivos salvos pelo Excel
            }
            linha = linha.trim();
            if (linha.isEmpty() || linha.equals(CABECALHO)) {
                continue;
            }
            Item item = lerLinha(linha);
            if (item == null || !idsVistos.add(item.getId())) {
                ignoradas++;
            } else {
                itens.add(item);
            }
        }

        // As linhas inválidas serão perdidas no próximo salvamento: guarda uma cópia antes.
        if (ignoradas > 0) {
            Files.copy(arquivo, Path.of(arquivo + ".bak"), StandardCopyOption.REPLACE_EXISTING);
        }
        return new Resultado(itens, ignoradas);
    }

    /** Converte uma linha em Item, ou devolve null se a linha estiver inválida. */
    private Item lerLinha(String linha) {
        String[] c = linha.split(";", -1);
        if (c.length != 7) {
            return null;
        }
        try {
            TipoItem tipo = TipoItem.valueOf(c[0].trim());
            int id = Integer.parseInt(c[1].trim());
            if (id <= 0) {
                return null;
            }
            double peso = Double.parseDouble(c[3].trim());
            int valor = Integer.parseInt(c[4].trim());
            int atributo = Integer.parseInt(c[5].trim());
            boolean raro = Boolean.parseBoolean(c[6].trim());
            return tipo.criar(id, c[2], peso, valor, atributo, raro);
        } catch (IllegalArgumentException e) {
            // cobre tipo desconhecido, número mal formatado e dados rejeitados pela validação do modelo
            return null;
        }
    }

    /**
     * Grava todos os itens. Escreve primeiro num arquivo temporário e só depois
     * substitui o original, para não corromper os dados se algo falhar no meio.
     */
    public void salvar(List<Item> itens) throws IOException {
        List<String> linhas = new ArrayList<>();
        linhas.add(CABECALHO);
        for (Item i : itens) {
            linhas.add(String.join(";",
                    i.getTipo().name(),
                    String.valueOf(i.getId()),
                    i.getNome(),
                    String.valueOf(i.getPeso()),
                    String.valueOf(i.getValor()),
                    String.valueOf(i.getAtributo()),
                    String.valueOf(i.isRaro())));
        }

        Path temporario = Path.of(arquivo + ".tmp");
        Files.write(temporario, linhas, StandardCharsets.UTF_8);
        try {
            Files.move(temporario, arquivo, StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        } catch (AtomicMoveNotSupportedException e) {
            Files.move(temporario, arquivo, StandardCopyOption.REPLACE_EXISTING);
        }
    }
}
