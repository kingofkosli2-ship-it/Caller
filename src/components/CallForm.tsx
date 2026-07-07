import { useCallback, useRef, useState } from "react";
import axios from "axios";
import { initiateCall } from "../api/call";
import { useTimer } from "../hooks/useTimer";
import {
  getDefaultMessage,
  getDefaultMinutes,
  getStoredPhone,
  storePhone,
  validateMessage,
  validateMinutes,
  validatePhone,
} from "../utils/validation";
import { Button } from "./Button";
import { Countdown } from "./Countdown";
import { Input } from "./Input";
import { Textarea } from "./Textarea";

type StatusMessage = { type: "success" | "error"; text: string } | null;

export function CallForm() {
  const [phone, setPhone] = useState(getStoredPhone);
  const [minutes, setMinutes] = useState(String(getDefaultMinutes()));
  const [message, setMessage] = useState(getDefaultMessage());
  const [statusMessage, setStatusMessage] = useState<StatusMessage>(null);

  const placeCallRef = useRef<() => Promise<void>>(async () => {});

  const { status, remainingMs, start, cancel, setCalling, reset } = useTimer({
    onComplete: () => placeCallRef.current(),
  });

  const placeCall = useCallback(async () => {
    const phoneError = validatePhone(phone);
    const messageError = validateMessage(message);

    if (phoneError || messageError) {
      setStatusMessage({
        type: "error",
        text: phoneError ?? messageError ?? "Validation failed",
      });
      reset();
      return;
    }

    storePhone(phone.trim());

    try {
      const result = await initiateCall({
        phoneNumber: phone.trim(),
        message: message.trim(),
      });

      if (result.success) {
        setStatusMessage({ type: "success", text: "Call placed successfully!" });
      } else {
        setStatusMessage({
          type: "error",
          text: result.error ?? "Failed to place call",
        });
      }
    } catch (error) {
      const text =
        axios.isAxiosError(error) && error.response?.data?.error
          ? String(error.response.data.error)
          : error instanceof Error
            ? error.message
            : "Failed to place call";
      setStatusMessage({ type: "error", text });
    } finally {
      reset();
    }
  }, [phone, message, reset]);

  placeCallRef.current = placeCall;

  const isTimerRunning = status === "running";
  const isCalling = status === "calling";
  const isBusy = isTimerRunning || isCalling;

  const handleSchedule = () => {
    setStatusMessage(null);

    const phoneError = validatePhone(phone);
    const minutesNum = Number(minutes);
    const minutesError = validateMinutes(minutesNum);
    const messageError = validateMessage(message);

    if (phoneError || minutesError || messageError) {
      setStatusMessage({
        type: "error",
        text: phoneError ?? minutesError ?? messageError ?? "Validation failed",
      });
      return;
    }

    storePhone(phone.trim());
    start(minutesNum * 60 * 1000);
  };

  const handleCallNow = () => {
    setStatusMessage(null);
    setCalling();
    void placeCall();
  };

  const handleCancel = () => {
    cancel();
    setStatusMessage(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <Input
        label="Phone Number"
        type="tel"
        placeholder="+15551234567"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        disabled={isBusy}
      />

      <Input
        label="Minutes Until Call"
        type="number"
        min={1}
        placeholder="5"
        value={minutes}
        onChange={(e) => setMinutes(e.target.value)}
        disabled={isBusy}
      />

      <Textarea
        label="Message"
        placeholder="What should the call say?"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        disabled={isBusy}
      />

      {isTimerRunning && <Countdown remainingMs={remainingMs} />}

      {isCalling && !isTimerRunning && (
        <div className="text-center py-3 text-sm text-gray-400 animate-pulse">
          Placing your call…
        </div>
      )}

      {statusMessage && (
        <div
          className={`text-sm text-center px-4 py-2.5 rounded-lg ${
            statusMessage.type === "success"
              ? "bg-green-500/10 text-green-400 border border-green-500/20"
              : "bg-red-500/10 text-red-400 border border-red-500/20"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <Button
          variant="primary"
          className="flex-1"
          onClick={handleSchedule}
          disabled={isBusy}
        >
          Schedule Call
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          onClick={handleCallNow}
          disabled={isBusy}
        >
          Call Me Now
        </Button>
        <Button
          variant="danger"
          className="flex-1"
          onClick={handleCancel}
          disabled={!isTimerRunning}
        >
          Cancel Timer
        </Button>
      </div>
    </div>
  );
}
