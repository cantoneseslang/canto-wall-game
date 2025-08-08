declare global {
  interface Window {
    webkitSpeechRecognition?: any
    SpeechRecognition?: any
    __recognizer?: any
  }
}
export {}