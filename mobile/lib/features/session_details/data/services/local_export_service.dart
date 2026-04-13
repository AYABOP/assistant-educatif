import 'dart:io';

import 'package:path_provider/path_provider.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;

import '../../../history/data/models/session_details_model.dart';

class LocalExportService {
  Future<File> exportTxt(SessionDetailsModel session) async {
    final directory = await getTemporaryDirectory();
    final file = File('${directory.path}/session_${session.sessionId}.txt');

    final content = _buildText(session);
    await file.writeAsString(content);
    return file;
  }

  Future<File> exportPdf(SessionDetailsModel session) async {
    final directory = await getTemporaryDirectory();
    final file = File('${directory.path}/session_${session.sessionId}.pdf');

    final document = pw.Document();
    document.addPage(
      pw.MultiPage(
        pageFormat: PdfPageFormat.a4,
        build: (context) => [
          pw.Header(level: 0, child: pw.Text('Session #${session.sessionId}')),
          _pdfSection('File Name', session.fileName),
          _pdfSection('Status', session.status),
          _pdfSection('Target Language', session.targetLanguage ?? '-'),
          _pdfSection('Transcription', session.transcription ?? ''),
          _pdfSection('Short Summary', session.shortSummary ?? ''),
          _pdfSection('Detailed Summary', session.detailedSummary ?? ''),
          _pdfSection('Translated Text', session.translatedText ?? ''),
        ],
      ),
    );

    await file.writeAsBytes(await document.save());
    return file;
  }

  pw.Widget _pdfSection(String title, String content) {
    return pw.Padding(
      padding: const pw.EdgeInsets.only(bottom: 12),
      child: pw.Column(
        crossAxisAlignment: pw.CrossAxisAlignment.start,
        children: [
          pw.Text(title, style: pw.TextStyle(fontSize: 14, fontWeight: pw.FontWeight.bold)),
          pw.SizedBox(height: 4),
          pw.Text(content.isEmpty ? 'No content.' : content),
        ],
      ),
    );
  }

  String _buildText(SessionDetailsModel session) {
    return '''Session #${session.sessionId}
File Name: ${session.fileName}
Status: ${session.status}
Target Language: ${session.targetLanguage ?? '-'}

=== Transcription ===
${session.transcription ?? ''}

=== Short Summary ===
${session.shortSummary ?? ''}

=== Detailed Summary ===
${session.detailedSummary ?? ''}

=== Translated Text ===
${session.translatedText ?? ''}
''';
  }
}
