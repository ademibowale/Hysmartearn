import React, { useState } from 'react';

export default function MuxUpload({ task, onUploaded }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function handleChoose(e) {
    setFile(e.target.files[0]);
  }

  async function handleUpload() {
    if (!file) return alert('Select a file');
    setUploading(true);
    try {
      const res = await fetch('/api/video/mux/create', { method:'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ taskId: task.id, partner: task.partner || 'unknown', userAddress: window.userAddress || '' }) });
      const j = await res.json();
      if (!j.success) throw new Error(j.error || 'create failed');
      if (j.demo) {
        // demo: simulate upload by POSTing to placeholder endpoint
        await new Promise(r => setTimeout(r, 1000));
        if (onUploaded) onUploaded({ success:true, demo:true, sessionId:j.sessionId });
      } else {
        const uploadUrl = j.upload_url || (j.asset && j.asset.url);
        if (!uploadUrl) throw new Error('No upload URL returned');
        // Upload file with PUT to upload_url
        const put = await fetch(uploadUrl, { method: 'PUT', body: file, headers: { 'Content-Type': file.type }});
        if (!put.ok) throw new Error('Upload failed');
        if (onUploaded) onUploaded({ success:true, sessionId:j.sessionId, asset: j.asset });
      }
    } catch (err) {
      alert('Upload failed: ' + (err.message || err));
    } finally {
      setUploading(false);
    }
  }

  return (
    <div style={{background:'#000', padding:12, borderRadius:8}}>
      <div style={{color:'#D4AF37', marginBottom:8}}>Upload video for task: {task.title}</div>
      <input type="file" accept="video/*" onChange={handleChoose} />
      <div style={{marginTop:8}}>
        <button onClick={handleUpload} style={{background:'#D4AF37', color:'#000', padding:'8px 12px', borderRadius:8}} disabled={uploading}>{uploading ? 'Uploading...' : 'Upload'}</button>
      </div>
    </div>
  );
}
