import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar } from '../../components/UI';
import { supabase } from '../../lib/supabase';
import { ORDER_INSPECTION_POINTS } from '../../data/orderInspectionPoints';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const INSPECTION_PHOTO_BUCKET = 'admin-inspection-photos';

function base64ToArrayBuffer(base64) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, '');
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const bytes = new Uint8Array(Math.max(0, Math.floor((clean.length * 3) / 4) - padding));
  let buffer = 0;
  let bits = 0;
  let offset = 0;

  for (let index = 0; index < clean.length; index += 1) {
    const char = clean[index];
    if (char === '=') break;
    const value = alphabet.indexOf(char);
    if (value < 0) continue;
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[offset] = (buffer >> bits) & 0xff;
      offset += 1;
    }
  }
  return bytes.buffer;
}

export default function AdminInspectionChecklistScreen({ navigation, route }) {
  const orderId = route?.params?.orderId;
  const [order, setOrder] = useState(null);
  const [inspection, setInspection] = useState(null);
  const [points, setPoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [savingPoint, setSavingPoint] = useState(null);
  const [uploadingPhotoPoint, setUploadingPhotoPoint] = useState(null);
  const [decisionBusy, setDecisionBusy] = useState(false);
  const [decisionToConfirm, setDecisionToConfirm] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const loadChecklist = useCallback(async () => {
    if (!supabase || !orderId) {
      setLoadError('Pesanan atau koneksi Supabase tidak tersedia.');
      setLoading(false);
      return;
    }
    setLoadError('');

    const { data: orderRow, error: orderError } = await supabase
      .from('orders')
      .select('id,order_code,status,eu_size,us_size,price,escrow_status')
      .eq('id', orderId)
      .single();
    if (orderError) {
      setLoadError(orderError.message);
      setLoading(false);
      return;
    }
    setOrder(orderRow);

    let { data: inspectionRow, error: inspectionError } = await supabase
      .from('order_inspections')
      .select('id,inspector_id,status,started_at,completed_at')
      .eq('order_id', orderId)
      .maybeSingle();
    if (inspectionError) {
      setLoadError(inspectionError.message);
      setLoading(false);
      return;
    }

    if (!inspectionRow && orderRow.status === 'verifying_27_points') {
      const { data, error } = await supabase.rpc('start_order_inspection', { p_order: orderId });
      if (error) {
        setLoadError(error.message);
        setLoading(false);
        return;
      }
      const inspectionId = typeof data === 'string' ? data : data?.id;
      const { data: created, error: createdError } = await supabase
        .from('order_inspections')
        .select('id,inspector_id,status,started_at,completed_at')
        .eq('id', inspectionId)
        .single();
      if (createdError) {
        setLoadError(createdError.message);
        setLoading(false);
        return;
      }
      inspectionRow = created;
    }

    if (!inspectionRow) {
      setPoints([]);
      setInspection(null);
      setLoading(false);
      return;
    }

    const { data: pointRows, error: pointError } = await supabase
      .from('order_inspection_points')
      .select('id,point_no,title,result,note,photo_path,checked_at,updated_at')
      .eq('inspection_id', inspectionRow.id)
      .order('point_no', { ascending: true });
    if (pointError) {
      setLoadError(pointError.message);
      setLoading(false);
      return;
    }

    const signedRows = await Promise.all((pointRows || []).map(async (point) => {
      const displayPoint = { ...point, title: ORDER_INSPECTION_POINTS[point.point_no - 1] || point.title };
      if (!point.photo_path) return displayPoint;
      const { data } = await supabase.storage
        .from(INSPECTION_PHOTO_BUCKET)
        .createSignedUrl(point.photo_path, 60 * 60);
      return { ...displayPoint, photo_url: data?.signedUrl || null };
    }));
    setInspection(inspectionRow);
    setPoints(signedRows);
    setLoading(false);
  }, [orderId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) loadChecklist();
    });
    return () => { active = false; };
  }, [loadChecklist]);

  const counts = useMemo(() => ({
    pass: points.filter((point) => point.result === 'pass').length,
    problem: points.filter((point) => point.result === 'problem').length,
    pending: points.filter((point) => point.result === 'pending').length,
  }), [points]);
  const editable = inspection?.status === 'in_progress' && order?.status === 'verifying_27_points';
  const canPass = editable && points.length === 27 && counts.pass === 27 && counts.pending === 0;
  const problemNotesMissing = points.filter((point) => point.result === 'problem' && !String(point.note || '').trim()).length;
  const canFail = editable && points.length === 27 && counts.problem > 0 && counts.pending === 0 && problemNotesMissing === 0;

  async function savePoint(point, result, note = point.note || '', photoPath = point.photo_path || null) {
    if (!editable) return false;
    setSavingPoint(point.point_no);
    setFeedback(null);
    const { error } = await supabase.rpc('save_order_inspection_point', {
      p_order: orderId,
      p_point_no: point.point_no,
      p_result: result,
      p_note: String(note || '').trim() || null,
      p_photo_path: photoPath,
    });
    if (error) {
      setFeedback({ type: 'error', text: `Gagal menyimpan titik ${point.point_no}: ${error.message}` });
      setSavingPoint(null);
      return false;
    }
    setPoints((current) => current.map((item) => item.point_no === point.point_no
      ? { ...item, result, note: String(note || '').trim() || null, photo_path: photoPath, checked_at: new Date().toISOString() }
      : item));
    setSavingPoint(null);
    return true;
  }

  async function pickPhoto(point, source) {
    try {
      let result;
      if (source === 'camera') {
        if (Platform.OS !== 'web') {
          const permission = await ImagePicker.requestCameraPermissionsAsync();
          if (!permission.granted) {
            setFeedback({ type: 'error', text: 'Izin kamera diperlukan untuk mengambil bukti pemeriksaan.' });
            return;
          }
        }
        // On web, launch directly from the user's click to preserve browser activation.
        result = await ImagePicker.launchCameraAsync({ allowsEditing: false, quality: 0.75, base64: true });
      } else {
        if (Platform.OS !== 'web') {
          const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!permission.granted) {
            setFeedback({ type: 'error', text: 'Izin galeri diperlukan untuk memilih bukti pemeriksaan.' });
            return;
          }
        }
        result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: false,
          quality: 0.75,
          base64: true,
        });
      }
      if (result.canceled) return;
      const asset = result.assets?.[0];
      if (!asset?.uri) throw new Error('Foto tidak dapat dibaca dari perangkat.');

      setUploadingPhotoPoint(point.point_no);
      let fileData;
      if (asset.base64) {
        fileData = base64ToArrayBuffer(asset.base64);
      } else {
        const response = await fetch(asset.uri);
        fileData = await response.arrayBuffer();
      }
      if (!fileData.byteLength) throw new Error('File foto kosong atau tidak dapat dibaca. Coba ambil foto ulang.');
      const mimeType = asset.mimeType || 'image/jpeg';
      const extension = mimeType.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'jpg';
      const path = `${(await supabase.auth.getUser()).data.user.id}/${orderId}/${point.point_no}-${Date.now()}.${extension}`;
      const { data: uploaded, error: uploadError } = await supabase.storage
        .from(INSPECTION_PHOTO_BUCKET)
        .upload(path, fileData, { contentType: mimeType, upsert: false });
      if (uploadError) throw new Error(uploadError.message);

      const saved = await savePoint(point, point.result || 'pending', point.note || '', uploaded.path);
      if (!saved) {
        await supabase.storage.from(INSPECTION_PHOTO_BUCKET).remove([uploaded.path]);
        return;
      }
      const { data: signed, error: signedError } = await supabase.storage
        .from(INSPECTION_PHOTO_BUCKET)
        .createSignedUrl(uploaded.path, 60 * 60);
      if (signedError) throw new Error(`Foto tersimpan, tetapi pratinjau gagal dibuka: ${signedError.message}`);
      setPoints((current) => current.map((item) => item.point_no === point.point_no
        ? { ...item, photo_url: signed?.signedUrl || null }
        : item));
      setFeedback({ type: 'success', text: `Foto untuk titik ${point.point_no} berhasil disimpan.` });
    } catch (error) {
      setFeedback({ type: 'error', text: `Gagal menambahkan foto: ${error.message || 'Silakan coba lagi.'}` });
      setSavingPoint(null);
    } finally {
      setUploadingPhotoPoint(null);
    }
  }

  function selectProblem(point) {
    savePoint(point, 'problem', point.note || '', point.photo_path || null);
  }

  async function finishInspection(decision) {
    setDecisionBusy(true);
    const { error } = await supabase.rpc('complete_order_inspection', {
      p_order: orderId,
      p_decision: decision,
    });
    setDecisionBusy(false);
    if (error) {
      setFeedback({ type: 'error', text: `Pemeriksaan belum selesai: ${error.message}` });
      return;
    }
    await loadChecklist();
    setFeedback({
      type: 'success',
      text: decision === 'pass'
        ? 'Semua 27 titik lolos. Pesanan diteruskan ke pengiriman pembeli.'
        : 'Ada titik bermasalah. Pesanan dibatalkan dan status escrow diubah menjadi refunded.',
    });
  }

  function confirmFinish(decision) {
    setDecisionToConfirm(decision);
  }

  function renderPoint(point) {
    const isSaving = savingPoint === point.point_no;
    const isProblemSelected = point.result === 'problem';
    const statusLabel = point.result === 'pass' ? 'Lolos' : isProblemSelected ? 'Bermasalah' : 'Belum diperiksa';
    const statusVariant = point.result === 'pass' ? 'emerald' : isProblemSelected ? 'crimson' : 'neutral';
    return (
      <Card key={point.id} style={styles.pointCard}>
        <View style={styles.pointHeading}>
          <View style={styles.pointNumber}><Text style={styles.pointNumberText}>{String(point.point_no).padStart(2, '0')}</Text></View>
          <Text style={styles.pointTitle}>{point.title}</Text>
          <Badge label={statusLabel} variant={statusVariant} />
        </View>
        <TextInput
          value={point.note || ''}
          editable={editable && !isSaving}
          onChangeText={(value) => setPoints((current) => current.map((item) => item.point_no === point.point_no ? { ...item, note: value } : item))}
          placeholder={point.result === 'problem' ? 'Catatan wajib: jelaskan temuan' : 'Catatan pemeriksaan (opsional)'}
          placeholderTextColor={COLORS.textSubtle}
          multiline
          style={styles.noteInput}
          accessibilityLabel={`Catatan pemeriksaan ${point.point_no}`}
          onEndEditing={(event) => savePoint(
            point,
            point.result || 'pending',
            event.nativeEvent.text,
            point.photo_path || null
          )}
        />
        {point.photo_url ? (
          <Image
            source={{ uri: point.photo_url }}
            style={styles.photoPreview}
            resizeMode="cover"
            onError={(event) => setFeedback({
              type: 'error',
              text: `Foto titik ${point.point_no} tersimpan, tetapi pratinjau gagal dimuat: ${event.nativeEvent?.error || 'URL foto tidak dapat dibuka.'}`,
            })}
          />
        ) : null}

        {editable ? (
          <>
            <View style={styles.pointActions}>
              <TouchableOpacity
                disabled={isSaving}
                onPress={() => savePoint(point, 'pass', point.note || '', point.photo_path || null)}
                style={[styles.resultButton, styles.passButton, point.result === 'pass' && styles.selectedPass]}
                accessibilityRole="button"
              >
                <MaterialIcons name="check-circle" size={17} color={point.result === 'pass' ? COLORS.white : COLORS.emeraldDark} />
                <Text style={[styles.resultText, point.result === 'pass' && styles.selectedResultText]}>Lolos</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={isSaving}
                onPress={() => selectProblem(point)}
                style={[styles.resultButton, styles.problemButton, isProblemSelected && styles.selectedProblem]}
                accessibilityRole="button"
              >
                <MaterialIcons name="report-problem" size={17} color={isProblemSelected ? COLORS.white : COLORS.crimson} />
                <Text style={[styles.resultText, { color: isProblemSelected ? COLORS.white : COLORS.crimson }]}>Bermasalah</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={isSaving}
                onPress={() => pickPhoto(point, 'camera')}
                style={[styles.photoButton, styles.cameraButton]}
                accessibilityRole="button"
                accessibilityLabel={`Ambil foto kamera untuk titik ${point.point_no}`}
              >
                {uploadingPhotoPoint === point.point_no ? <ActivityIndicator size="small" color={COLORS.obsidian} /> : <MaterialIcons name="photo-camera" size={18} color={COLORS.textDark} />}
              </TouchableOpacity>
              <TouchableOpacity
                disabled={isSaving}
                onPress={() => pickPhoto(point, 'library')}
                style={styles.photoButton}
                accessibilityRole="button"
                accessibilityLabel={`Pilih foto galeri untuk titik ${point.point_no}`}
              >
                <MaterialIcons name="photo-library" size={18} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>
            {point.note && point.result !== 'pending' ? (
              <TouchableOpacity onPress={() => savePoint(point, point.result, point.note, point.photo_path || null)} style={styles.saveNoteButton}>
                <Text style={styles.saveNoteText}>Simpan catatan</Text>
              </TouchableOpacity>
            ) : null}
          </>
        ) : (
          point.note ? <Text style={styles.readOnlyNote}>{point.note}</Text> : null
        )}
      </Card>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="Pemeriksaan 27 Titik"
        subtitle={order?.order_code || 'Checklist autentikasi barang'}
        onBack={() => navigation.goBack()}
      />
      {loading ? (
        <View style={styles.loading}><ActivityIndicator size="large" color={COLORS.crimson} /><Text style={styles.loadingText}>Memuat checklist...</Text></View>
      ) : loadError ? (
        <View style={styles.loading}><MaterialIcons name="error-outline" size={32} color={COLORS.crimson} /><Text style={styles.errorText}>{loadError}</Text><TouchableOpacity onPress={() => { setLoading(true); loadChecklist(); }} style={styles.retry}><Text style={styles.retryText}>Coba lagi</Text></TouchableOpacity></View>
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            <Card style={styles.summaryCard}>
              <View style={styles.summaryTop}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.summaryTitle}>{order?.order_code}</Text>
                  <Text style={styles.summaryMeta}>Ukuran {order?.eu_size} / {order?.us_size} · Rp {Number(order?.price || 0).toLocaleString('id-ID')}</Text>
                </View>
                <Badge label={inspection?.status === 'passed' ? 'LOLOS' : inspection?.status === 'failed' ? 'TIDAK LOLOS' : 'SEDANG DIPERIKSA'} variant={inspection?.status === 'passed' ? 'emerald' : inspection?.status === 'failed' ? 'crimson' : 'amber'} />
              </View>
              <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.round(((counts.pass + counts.problem) / 27) * 100)}%` }]} /></View>
              <View style={styles.countRow}>
                <Text style={styles.countText}><Text style={styles.countPass}>{counts.pass}</Text> lolos</Text>
                <Text style={styles.countText}><Text style={styles.countProblem}>{counts.problem}</Text> bermasalah</Text>
                <Text style={styles.countText}>{counts.pending} belum diperiksa</Text>
              </View>
            {problemNotesMissing > 0 ? (
              <Text style={styles.problemDraftHint}>Isi catatan pada {problemNotesMissing} titik bermasalah sebelum menolak barang dan refund.</Text>
            ) : null}
              <Text style={styles.hintText}>Kurasi dilakukan admin dengan memeriksa 27 aspek produk dan membandingkannya dengan referensi. Lampu UV, kaca pembesar, atau timbangan dapat dipakai sebagai alat bantu sesuai kebutuhan; hasilnya dinilai bersama temuan fisik lainnya.</Text>
              <Text style={styles.hintText}>Tandai setiap titik. Catatan wajib diisi untuk temuan bermasalah; foto bukti dapat ditambahkan dari kamera atau galeri.</Text>
              {feedback ? (
                <View style={[styles.feedbackBox, feedback.type === 'error' && styles.feedbackError]}>
                  <MaterialIcons name={feedback.type === 'error' ? 'error-outline' : 'check-circle'} size={16} color={feedback.type === 'error' ? COLORS.crimsonDark : COLORS.emeraldDark} />
                  <Text style={[styles.feedbackText, feedback.type === 'error' && styles.feedbackErrorText]}>{feedback.text}</Text>
                </View>
              ) : null}
            </Card>

            <Card style={{ marginBottom: 10 }}>
              <Text style={styles.summaryTitle}>Alat bantu pemeriksaan</Text>
              <Text style={styles.hintText}>Gunakan sesuai kebutuhan dan ketersediaan. Hasil alat menjadi pendukung, bukan satu-satunya dasar keputusan.</Text>
              <Text style={styles.toolText}>• Lampu UV: membantu melihat respons bahan atau lem.</Text>
              <Text style={styles.toolText}>• Kaca pembesar: membantu memeriksa jahitan, cetakan, dan sambungan.</Text>
              <Text style={styles.toolText}>• Timbangan digital: membandingkan bobot jika tersedia referensi yang sesuai.</Text>
            </Card>

            {points.map(renderPoint)}
          </ScrollView>

          {editable ? (
            <View style={styles.footer}>
              <TouchableOpacity
                disabled={!canFail || decisionBusy}
                onPress={() => confirmFinish('fail')}
                style={[styles.finishButton, styles.finishReject, (!canFail || decisionBusy) && styles.finishDisabled]}
                accessibilityRole="button"
              >
                {decisionBusy ? <ActivityIndicator color={COLORS.crimson} /> : <MaterialIcons name="cancel" size={18} color={COLORS.crimson} />}
                <Text style={styles.finishRejectText}>Tolak & refund</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={!canPass || decisionBusy}
                onPress={() => confirmFinish('pass')}
                style={[styles.finishButton, styles.finishPass, (!canPass || decisionBusy) && styles.finishDisabled]}
                accessibilityRole="button"
              >
                {decisionBusy ? <ActivityIndicator color={COLORS.white} /> : <MaterialIcons name="verified" size={18} color={COLORS.white} />}
                <Text style={styles.finishPassText}>Lolos 27 titik</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.readOnlyFooter}>
              <Text style={styles.readOnlyFooterText}>Hasil pemeriksaan sudah dikunci.</Text>
              {feedback ? <Text style={styles.readOnlyFeedback}>{feedback.text}</Text> : null}
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} accessibilityRole="button">
                <Text style={styles.backButtonText}>Kembali ke antrean</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
      <Modal
        visible={Boolean(decisionToConfirm)}
        transparent
        animationType="fade"
        onRequestClose={() => setDecisionToConfirm(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.confirmCard}>
            <Text style={styles.confirmTitle}>{decisionToConfirm === 'pass' ? 'Loloskan barang?' : 'Tolak barang?'}</Text>
            <Text style={styles.confirmCopy}>
              {decisionToConfirm === 'pass'
                ? 'Semua 27 titik akan dikunci sebagai hasil pemeriksaan dan pesanan diteruskan ke pengiriman pembeli.'
                : 'Pesanan dibatalkan, status escrow menjadi refunded, dan listing dikembalikan tersedia.'}
            </Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setDecisionToConfirm(null)} accessibilityRole="button">
                <Text style={styles.cancelButtonText}>Periksa lagi</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmButton, decisionToConfirm === 'fail' && styles.rejectConfirmButton]}
                disabled={decisionBusy}
                onPress={() => {
                  const decision = decisionToConfirm;
                  setDecisionToConfirm(null);
                  if (decision) finishInspection(decision);
                }}
                accessibilityRole="button"
              >
                {decisionBusy ? <ActivityIndicator color={COLORS.white} /> : null}
                <Text style={styles.confirmButtonText}>{decisionToConfirm === 'pass' ? 'Loloskan' : 'Tolak & refund'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 14, paddingBottom: 20 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  loadingText: { color: COLORS.textSubtle, fontFamily: FONTS.bodyMedium, fontSize: 12, marginTop: 10 },
  errorText: { color: COLORS.crimsonDark, fontFamily: FONTS.bodySemiBold, fontSize: 13, textAlign: 'center', marginTop: 12 },
  retry: { backgroundColor: COLORS.obsidian, borderRadius: RADIUS.md, paddingHorizontal: 16, paddingVertical: 10, marginTop: 14 },
  retryText: { color: COLORS.white, fontFamily: FONTS.displayBold, fontSize: 12 },
  summaryCard: { marginBottom: 10 },
  summaryTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  summaryTitle: { color: COLORS.textDark, fontFamily: FONTS.displayExtraBold, fontSize: 15 },
  summaryMeta: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 11, marginTop: 5 },
  progressTrack: { height: 7, backgroundColor: COLORS.borderLight, borderRadius: RADIUS.full, overflow: 'hidden', marginTop: 14 },
  progressFill: { height: '100%', backgroundColor: COLORS.emerald, borderRadius: RADIUS.full },
  countRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6, marginTop: 9 },
  countText: { color: COLORS.textSubtle, fontFamily: FONTS.bodySemiBold, fontSize: 9 },
  countPass: { color: COLORS.emeraldDark },
  countProblem: { color: COLORS.crimsonDark },
  hintText: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 10, lineHeight: 15, marginTop: 10 },
  toolText: { color: COLORS.textDark, fontFamily: FONTS.bodyRegular, fontSize: 11, lineHeight: 16, marginTop: 4 },
  pointCard: { marginTop: 8, padding: 12 },
  pointHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pointNumber: { width: 29, height: 29, borderRadius: 9, backgroundColor: COLORS.obsidian, justifyContent: 'center', alignItems: 'center' },
  pointNumberText: { color: COLORS.white, fontFamily: FONTS.displayBold, fontSize: 10 },
  pointTitle: { flex: 1, color: COLORS.textDark, fontFamily: FONTS.displaySemiBold, fontSize: 12, lineHeight: 17 },
  noteInput: { minHeight: 42, maxHeight: 100, borderWidth: 1, borderColor: COLORS.borderDefault, borderRadius: RADIUS.md, color: COLORS.textDark, fontFamily: FONTS.bodyRegular, fontSize: 11, paddingHorizontal: 10, paddingVertical: 8, marginTop: 10, textAlignVertical: 'top' },
  problemDraftHint: { color: COLORS.crimsonDark, fontFamily: FONTS.bodySemiBold, fontSize: 10, lineHeight: 14, marginTop: 7 },
  photoPreview: { height: 150, width: '100%', borderRadius: RADIUS.md, marginTop: 9, backgroundColor: COLORS.borderLight },
  pointActions: { flexDirection: 'row', gap: 7, marginTop: 9 },
  resultButton: { minHeight: 38, flex: 1, borderRadius: RADIUS.md, paddingHorizontal: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 },
  passButton: { backgroundColor: COLORS.emeraldSoft },
  problemButton: { backgroundColor: COLORS.crimsonSoft },
  selectedPass: { backgroundColor: COLORS.emeraldDark },
  selectedProblem: { backgroundColor: COLORS.crimson },
  resultText: { color: COLORS.emeraldDark, fontFamily: FONTS.displayBold, fontSize: 10 },
  selectedResultText: { color: COLORS.white },
  photoButton: { width: 40, minHeight: 38, borderRadius: RADIUS.md, backgroundColor: COLORS.borderLight, alignItems: 'center', justifyContent: 'center' },
  cameraButton: { backgroundColor: COLORS.amberSoft },
  feedbackBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 7, padding: 9, borderRadius: RADIUS.md, backgroundColor: COLORS.emeraldSoft, marginTop: 10 },
  feedbackError: { backgroundColor: COLORS.crimsonSoft },
  feedbackText: { flex: 1, color: COLORS.emeraldDark, fontFamily: FONTS.bodySemiBold, fontSize: 10, lineHeight: 15 },
  feedbackErrorText: { color: COLORS.crimsonDark },
  saveNoteButton: { alignSelf: 'flex-end', marginTop: 8, paddingVertical: 4, paddingHorizontal: 3 },
  saveNoteText: { color: COLORS.crimsonDark, fontFamily: FONTS.displayBold, fontSize: 10 },
  readOnlyNote: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 11, marginTop: 8 },
  footer: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 16, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.borderDefault },
  finishButton: { minHeight: 46, flex: 1, borderRadius: RADIUS.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 8 },
  finishReject: { backgroundColor: COLORS.crimsonSoft },
  finishPass: { backgroundColor: COLORS.emerald },
  finishDisabled: { opacity: 0.45 },
  finishRejectText: { color: COLORS.crimsonDark, fontFamily: FONTS.displayBold, fontSize: 11 },
  finishPassText: { color: COLORS.white, fontFamily: FONTS.displayBold, fontSize: 11 },
  readOnlyFooter: { padding: 15, paddingBottom: 18, alignItems: 'center', backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: COLORS.borderDefault },
  readOnlyFooterText: { color: COLORS.textSubtle, fontFamily: FONTS.bodySemiBold, fontSize: 11 },
  readOnlyFeedback: { color: COLORS.emeraldDark, fontFamily: FONTS.bodySemiBold, fontSize: 10, textAlign: 'center', marginTop: 6 },
  backButton: { marginTop: 9, paddingVertical: 5, paddingHorizontal: 8 },
  backButtonText: { color: COLORS.crimsonDark, fontFamily: FONTS.displayBold, fontSize: 11 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(17,17,17,0.5)', alignItems: 'center', justifyContent: 'center', padding: 22 },
  confirmCard: { width: '100%', maxWidth: 420, backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  confirmTitle: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 17, textAlign: 'center' },
  confirmCopy: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 8 },
  confirmActions: { flexDirection: 'row', gap: 9, marginTop: 18 },
  cancelButton: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.borderDefault, borderRadius: RADIUS.md },
  cancelButtonText: { color: COLORS.textDark, fontFamily: FONTS.displaySemiBold, fontSize: 11 },
  confirmButton: { flex: 1.2, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.emerald, borderRadius: RADIUS.md, flexDirection: 'row', gap: 6, paddingHorizontal: 8 },
  rejectConfirmButton: { backgroundColor: COLORS.crimson },
  confirmButtonText: { color: COLORS.white, fontFamily: FONTS.displayBold, fontSize: 11 },
});
