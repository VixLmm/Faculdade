package main;

import gui.JanelaPrincipal;
import persistencia.InventarioRepositorio;
import servico.InventarioService;

import javax.swing.JOptionPane;
import javax.swing.SwingUtilities;
import javax.swing.UIManager;
import java.io.IOException;
import java.nio.file.Path;

public class Main {

    private static final String ARQUIVO_PADRAO = "inventario.csv";

    /** Uso: java -cp out main.Main [caminho/do/arquivo.csv] */
    public static void main(String[] args) {
        Path arquivo = Path.of(args.length > 0 ? args[0] : ARQUIVO_PADRAO);
        SwingUtilities.invokeLater(() -> iniciar(arquivo));
    }

    private static void iniciar(Path arquivo) {
        usarTemaNimbus();
        try {
            InventarioService service = new InventarioService(new InventarioRepositorio(arquivo));
            new JanelaPrincipal(service, arquivo).setVisible(true);

            if (service.getLinhasIgnoradas() > 0) {
                JOptionPane.showMessageDialog(null,
                        service.getLinhasIgnoradas() + " linha(s) inválida(s) do arquivo foram ignoradas.\n"
                                + "Uma cópia do arquivo original foi guardada em:\n" + arquivo + ".bak",
                        "Arquivo com dados inválidos", JOptionPane.WARNING_MESSAGE);
            }
        } catch (IOException e) {
            // Não abre com lista vazia: o próximo salvamento sobrescreveria um arquivo que só não conseguimos ler.
            JOptionPane.showMessageDialog(null,
                    "Não foi possível ler o arquivo de dados:\n" + arquivo.toAbsolutePath() + "\n\n" + e,
                    "Erro ao abrir", JOptionPane.ERROR_MESSAGE);
            System.exit(1);
        }
    }

    private static void usarTemaNimbus() {
        try {
            for (UIManager.LookAndFeelInfo info : UIManager.getInstalledLookAndFeels()) {
                if ("Nimbus".equals(info.getName())) {
                    UIManager.setLookAndFeel(info.getClassName());
                    return;
                }
            }
        } catch (Exception e) {
            // sem o Nimbus, o Swing usa o tema padrão
        }
    }
}
