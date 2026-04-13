# Manual Verification Checklist (Flutter + FastAPI)

## Authentication
- Register with a new email.
- Login with valid credentials.
- Try login with invalid password and verify friendly error.
- Logout from Home and verify redirect to Login.
- Try opening protected routes without token and verify redirect.

## Upload and Processing
- Import a valid audio file and upload successfully.
- Verify processing steps complete: transcribed -> summarized -> translated.
- Try unsupported file format and verify readable error.

## Results and History
- Verify result screen shows transcription, short summary, detailed summary, translated text.
- Verify history list contains newly processed session (newest first).
- Open session details from history.

## Edit and Delete
- Edit transcription/summary fields and save.
- Re-open details to verify changes persisted.
- Delete session with confirmation dialog.
- Verify deleted session no longer appears in history.

## Share and Export
- Share current session content.
- Export TXT and share file.
- Export PDF and share file.

## Error/Edge States
- Disable network and verify network error message.
- Force expired token and verify redirect to Login.
- Verify empty history state is rendered.
- Verify loading indicators appear during upload/processing/save/delete.
