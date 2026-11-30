package gui;

import modelo.Item;
import modelo.TipoItem;
import servico.InventarioService;

import javax.swing.BorderFactory;
import javax.swing.BoxLayout;
import javax.swing.JButton;
import javax.swing.JCheckBox;
import javax.swing.JComboBox;
import javax.swing.JFrame;
import javax.swing.JLabel;
import javax.swing.JOptionPane;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTable;
import javax.swing.JTextField;
import javax.swing.ListSelectionModel;
import javax.swing.table.DefaultTableModel;
import java.awt.BorderLayout;
import java.awt.Dimension;
import java.awt.FlowLayout;
import java.awt.GridBagConstraints;
import java.awt.GridBagLayout;
import java.awt.Insets;
import java.io.IOException;
import java.nio.file.Path;
import java.util.Locale;

/**
 * Janela principal: formulário à esquerda (caixas de texto, dropdown e checkbox),
 * tabela com os itens ao centro e barra de status embaixo.
 */
public class JanelaPrincipal extends JFrame {

    private static final int COLUNA_ID = 0;

    private final InventarioService service;

    private final DefaultTableModel modeloTabela = new DefaultTableModel(
            new Object[]{"ID", "Tipo", "Nome", "Peso (kg)", "Valor", "Atributo", "Raro"}, 0) {
        @Override
        public boolean isCellEditable(int linha, int coluna) {
            return false; // a edição é feita pelo formulário, não direto na tabela
        }

        @Override
        public Class<?> getColumnClass(int coluna) {
            return switch (coluna) {
                case 0, 4 -> Integer.class;
                case 3 -> Double.class;
                default -> String.class; // ordenação numérica nas colunas de número
            };
        }
    };
    private final JTable tabela = new JTable(modeloTabela);

    private final JComboBox<TipoItem> comboTipo = new JComboBox<>(TipoItem.values());
    private final JTextField campoNome = new JTextField(16);
    private final JTextField campoPeso = new JTextField(16);
    private final JTextField campoValor = new JTextField(16);
    private final JLabel rotuloAtributo = new JLabel();
    private final JTextField campoAtributo = new JTextField(16);
    private final JCheckBox checkRaro = new JCheckBox("Item raro");

    private final JButton botaoAdicionar = new JButton("Adicionar");
    private final JButton botaoAtualizar = new JButton("Atualizar");
    private final JButton botaoRemover = new JButton("Remover");
    private final JButton botaoLimpar = new JButton("Limpar");

    private final JLabel barraStatus = new JLabel(" ");

    /** Evita tratar como "seleção do usuário" as mudanças feitas ao recarregar a tabela. */
    private boolean recarregando = false;

    public JanelaPrincipal(InventarioService service, Path arquivo) {
        super("RPG de Inventário");
        this.service = service;

        setDefaultCloseOperation(EXIT_ON_CLOSE);
        setLayout(new BorderLayout(8, 8));
        ((JPanel) getContentPane()).setBorder(BorderFactory.createEmptyBorder(8, 8, 4, 8));

        add(criarPainelFormulario(), BorderLayout.WEST);
        add(criarPainelTabela(), BorderLayout.CENTER);

        JPanel rodape = new JPanel(new BorderLayout());
        barraStatus.setBorder(BorderFactory.createEmptyBorder(2, 2, 2, 2));
        rodape.add(barraStatus, BorderLayout.CENTER);
        JLabel infoArquivo = new JLabel("Arquivo: " + arquivo.toAbsolutePath());
        infoArquivo.setEnabled(false);
        rodape.add(infoArquivo, BorderLayout.SOUTH);
        add(rodape, BorderLayout.SOUTH);

        configurarEventos();
        recarregarTabela();
        atualizarEstadoDosControles();

        setMinimumSize(new Dimension(820, 420));
        pack();
        setSize(Math.max(getWidth(), 900), Math.max(getHeight(), 480));
        setLocationRelativeTo(null);
    }

    // ------------------------------------------------------------------ montagem da tela

    private JPanel criarPainelFormulario() {
        JPanel formulario = new JPanel(new GridBagLayout());
        formulario.setBorder(BorderFactory.createTitledBorder("Dados do item"));

        GridBagConstraints c = new GridBagConstraints();
        c.insets = new Insets(4, 6, 4, 6);
        c.anchor = GridBagConstraints.WEST;
        c.fill = GridBagConstraints.HORIZONTAL;

        adicionarLinha(formulario, c, 0, new JLabel("Tipo:"), comboTipo);
        adicionarLinha(formulario, c, 1, new JLabel("Nome:"), campoNome);
        adicionarLinha(formulario, c, 2, new JLabel("Peso (kg):"), campoPeso);
        adicionarLinha(formulario, c, 3, new JLabel("Valor (moedas):"), campoValor);
        adicionarLinha(formulario, c, 4, rotuloAtributo, campoAtributo);

        c.gridx = 1;
        c.gridy = 5;
        formulario.add(checkRaro, c);

        JPanel botoes = new JPanel(new FlowLayout(FlowLayout.CENTER, 6, 6));
        botoes.add(botaoAdicionar);
        botoes.add(botaoAtualizar);
        botoes.add(botaoRemover);
        botoes.add(botaoLimpar);

        // Empilha formulário e botões no topo, sem esticá-los para a altura da janela.
        JPanel pilha = new JPanel();
        pilha.setLayout(new BoxLayout(pilha, BoxLayout.Y_AXIS));
        pilha.add(formulario);
        pilha.add(botoes);

        JPanel lateral = new JPanel(new BorderLayout());
        lateral.add(pilha, BorderLayout.NORTH);
        return lateral;
    }

    private void adicionarLinha(JPanel painel, GridBagConstraints c, int linha, JLabel rotulo, java.awt.Component campo) {
        c.gridy = linha;
        c.gridx = 0;
        c.weightx = 0;
        painel.add(rotulo, c);
        c.gridx = 1;
        c.weightx = 1;
        painel.add(campo, c);
    }

    private JScrollPane criarPainelTabela() {
        tabela.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        tabela.setAutoCreateRowSorter(true); // clicar no cabeçalho ordena
        tabela.setFillsViewportHeight(true);
        tabela.setRowHeight(24);
        int[] larguras = {40, 80, 200, 80, 70, 120, 50}; // ID, Tipo, Nome, Peso, Valor, Atributo, Raro
        for (int i = 0; i < larguras.length; i++) {
            tabela.getColumnModel().getColumn(i).setPreferredWidth(larguras[i]);
        }
        return new JScrollPane(tabela);
    }

    // ------------------------------------------------------------------ eventos

    private void configurarEventos() {
        comboTipo.addActionListener(e -> atualizarRotuloAtributo());

        tabela.getSelectionModel().addListSelectionListener(e -> {
            if (!e.getValueIsAdjusting() && !recarregando) {
                aoMudarSelecao();
            }
        });

        botaoAdicionar.addActionListener(e -> adicionar());
        botaoAtualizar.addActionListener(e -> atualizar());
        botaoRemover.addActionListener(e -> remover());
        botaoLimpar.addActionListener(e -> limparFormulario());
    }

    private void adicionar() {
        try {
            TipoItem tipo = (TipoItem) comboTipo.getSelectedItem();
            Item novo = service.adicionar(tipo,
                    campoNome.getText(),
                    lerPeso(),
                    lerInteiro(campoValor, "Valor"),
                    lerInteiro(campoAtributo, tipo.getRotuloAtributo()),
                    checkRaro.isSelected());
            recarregarTabela();
            limparFormulario();
            mostrarStatus("Item adicionado: " + novo.getNome());
        } catch (IllegalArgumentException e) {
            mostrarAviso(e.getMessage());
        } catch (IOException e) {
            mostrarErroDeArquivo(e);
        }
    }

    private void atualizar() {
        Integer id = idSelecionado();
        if (id == null) {
            mostrarAviso("Selecione um item na tabela para atualizar.");
            return;
        }
        try {
            Item atual = service.buscarPorId(id).orElseThrow(() -> new IllegalArgumentException("Item não encontrado."));
            service.atualizar(id,
                    campoNome.getText(),
                    lerPeso(),
                    lerInteiro(campoValor, "Valor"),
                    lerInteiro(campoAtributo, atual.getTipo().getRotuloAtributo()),
                    checkRaro.isSelected());
            recarregarTabela();
            selecionarPorId(id);
            mostrarStatus("Item atualizado: " + campoNome.getText().trim());
        } catch (IllegalArgumentException e) {
            mostrarAviso(e.getMessage());
        } catch (IOException e) {
            mostrarErroDeArquivo(e);
        }
    }

    private void remover() {
        Integer id = idSelecionado();
        if (id == null) {
            mostrarAviso("Selecione um item na tabela para remover.");
            return;
        }
        Item item = service.buscarPorId(id).orElse(null);
        if (item == null) {
            return;
        }
        int resposta = JOptionPane.showConfirmDialog(this,
                "Remover o item '" + item.getNome() + "'?",
                "Confirmar remoção", JOptionPane.YES_NO_OPTION, JOptionPane.QUESTION_MESSAGE);
        if (resposta != JOptionPane.YES_OPTION) {
            return;
        }
        try {
            service.remover(id);
            recarregarTabela();
            limparFormulario();
            mostrarStatus("Item removido: " + item.getNome());
        } catch (IOException e) {
            mostrarErroDeArquivo(e);
        }
    }

    // ------------------------------------------------------------------ leitura dos campos

    private double lerPeso() {
        String texto = campoPeso.getText().trim().replace(',', '.');
        try {
            return Double.parseDouble(texto);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Peso inválido: digite um número (ex.: 2.5).");
        }
    }

    private int lerInteiro(JTextField campo, String nomeDoCampo) {
        try {
            return Integer.parseInt(campo.getText().trim());
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException(nomeDoCampo + " inválido: digite um número inteiro.");
        }
    }

    // ------------------------------------------------------------------ estado da tela

    private Integer idSelecionado() {
        int linha = tabela.getSelectedRow();
        return linha < 0 ? null : (Integer) tabela.getValueAt(linha, COLUNA_ID);
    }

    private void aoMudarSelecao() {
        Integer id = idSelecionado();
        if (id != null) {
            service.buscarPorId(id).ifPresent(this::preencherFormulario);
        }
        atualizarEstadoDosControles();
    }

    private void preencherFormulario(Item item) {
        comboTipo.setSelectedItem(item.getTipo());
        campoNome.setText(item.getNome());
        campoPeso.setText(String.valueOf(item.getPeso()));
        campoValor.setText(String.valueOf(item.getValor()));
        campoAtributo.setText(String.valueOf(item.getAtributo()));
        checkRaro.setSelected(item.isRaro());
    }

    private void limparFormulario() {
        tabela.clearSelection();
        comboTipo.setSelectedIndex(0);
        campoNome.setText("");
        campoPeso.setText("");
        campoValor.setText("");
        campoAtributo.setText("");
        checkRaro.setSelected(false);
        atualizarEstadoDosControles();
        campoNome.requestFocusInWindow();
    }

    /** Com item selecionado: só Atualizar/Remover. Sem seleção: só Adicionar (e o tipo pode ser escolhido). */
    private void atualizarEstadoDosControles() {
        boolean haSelecao = tabela.getSelectedRow() >= 0;
        botaoAdicionar.setEnabled(!haSelecao);
        botaoAtualizar.setEnabled(haSelecao);
        botaoRemover.setEnabled(haSelecao);
        comboTipo.setEnabled(!haSelecao); // o tipo de um item existente não muda
        atualizarRotuloAtributo();
    }

    private void atualizarRotuloAtributo() {
        TipoItem tipo = (TipoItem) comboTipo.getSelectedItem();
        rotuloAtributo.setText(tipo.getRotuloAtributo() + ":");
    }

    private void recarregarTabela() {
        recarregando = true;
        try {
            modeloTabela.setRowCount(0);
            for (Item i : service.listar()) {
                modeloTabela.addRow(new Object[]{
                        i.getId(), i.getTipo().toString(), i.getNome(),
                        i.getPeso(), i.getValor(), i.getDetalhe(), i.isRaro() ? "Sim" : "Não"});
            }
        } finally {
            recarregando = false;
        }
        mostrarStatus(String.format(Locale.forLanguageTag("pt-BR"),
                "%d item(ns) | %.2f kg | %d moedas",
                service.listar().size(), service.pesoTotal(), service.valorTotal()));
    }

    private void selecionarPorId(int id) {
        for (int linha = 0; linha < tabela.getRowCount(); linha++) {
            if ((Integer) tabela.getValueAt(linha, COLUNA_ID) == id) {
                tabela.setRowSelectionInterval(linha, linha);
                return;
            }
        }
    }

    // ------------------------------------------------------------------ mensagens

    private void mostrarStatus(String texto) {
        barraStatus.setText(texto);
    }

    private void mostrarAviso(String mensagem) {
        JOptionPane.showMessageDialog(this, mensagem, "Atenção", JOptionPane.WARNING_MESSAGE);
    }

    private void mostrarErroDeArquivo(IOException e) {
        JOptionPane.showMessageDialog(this,
                "Não foi possível salvar o arquivo. A alteração foi desfeita.\n\n" + e.getMessage(),
                "Erro ao salvar", JOptionPane.ERROR_MESSAGE);
        recarregarTabela();
        limparFormulario();
    }
}
