"use client";

import { useRef, useState } from "react";
import { useAccount } from "wagmi";
import {
  ArrowUpTrayIcon,
  CheckBadgeIcon,
  CircleStackIcon,
  DocumentTextIcon,
  LockClosedIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { useDeployedContractInfo, useScaffoldReadContract, useScaffoldWriteContract } from "~~/hooks/scaffold-eth";
import { hashFile } from "~~/utils/hashFile";

const contractName = "DocumentRegistry";
type SelectedFile = { name: string; hash: `0x${string}` };

export function DocumentPanel({ mode }: { mode: "verify" | "register" }) {
  const verify = mode === "verify";
  const { address, chainId } = useAccount();
  const picker = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<SelectedFile>();
  const [reading, setReading] = useState(false);
  const [drag, setDrag] = useState(false);
  const [error, setError] = useState("");
  const [tx, setTx] = useState("");

  const contract = useDeployedContractInfo({ contractName });
  const count = useScaffoldReadContract({ contractName, functionName: "getDocumentsCount" });
  const record = useScaffoldReadContract({
    contractName,
    functionName: "getDocument",
    args: [file?.hash],
    query: { enabled: !!file },
    watch: true,
  });
  const { writeContractAsync, isPending, isMining } = useScaffoldWriteContract({ contractName });
  const busy = isPending || isMining;
  const offline = (!contract.isLoading && !contract.data) || count.isError || record.isError;
  const entry = record.data;
  const found = !!entry && entry.number > 0n;

  async function choose(input?: File) {
    if (reading || busy) return;
    setFile(undefined);
    setError("");
    setTx("");
    if (!input) return;
    setReading(true);
    try {
      setFile({ name: input.name, hash: await hashFile(input) });
    } catch {
      setError("Файл не удалось прочитать. Откройте приложение на localhost и выберите файл ещё раз.");
    } finally {
      setReading(false);
    }
  }

  async function register() {
    if (!file || !entry || found || !address || chainId !== 31337 || busy || offline) return;
    setError("");
    try {
      const result = await writeContractAsync({ functionName: "registerDocument", args: [file.hash] });
      if (!result) {
        setError("Проверьте сеть Hardhat и подключение MetaMask.");
        return;
      }
      setTx(result);
      await Promise.all([count.refetch(), record.refetch()]);
    } catch (e) {
      const rejected = e instanceof Error && /reject|denied|4001/i.test(e.message);
      setError(
        rejected
          ? "Подтверждение отменено в кошельке."
          : "Не удалось подтвердить запись. Проверьте сеть и результат во вкладке «Проверка».",
      );
      await record.refetch();
    }
  }

  const waiting = !file || !entry || offline || found || !!tx || busy;
  return (
    <>
      <div className="intro">
        <div>
          <h1>{verify ? "Проверка документа" : "Регистрация документа"}</h1>
          <p>
            {verify
              ? "Сравните содержимое файла с записями в реестре."
              : "Зафиксируйте хеш файла и время регистрации в блокчейне."}
          </p>
        </div>
        <div className="count">
          <CircleStackIcon />
          Записей в реестре <strong>{offline ? "—" : (count.data?.toString() ?? "…")}</strong>
        </div>
      </div>
      {offline && (
        <div className="warning" role="alert">
          Реестр недоступен. Запустите Hardhat, выполните деплой контракта и обновите страницу.
        </div>
      )}
      <div className="panels">
        <section>
          <h2>{verify ? "Файл для проверки" : "Исходный файл"}</h2>
          <input
            hidden
            ref={picker}
            type="file"
            aria-label="Выберите документ"
            onChange={e => {
              void choose(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          {!file ? (
            <button
              className={drag ? "drop active" : "drop"}
              disabled={reading || busy}
              onClick={() => picker.current?.click()}
              onDragOver={e => {
                e.preventDefault();
                setDrag(true);
              }}
              onDragLeave={() => setDrag(false)}
              onDrop={e => {
                e.preventDefault();
                setDrag(false);
                void choose(e.dataTransfer.files[0]);
              }}
            >
              <span className="upload">
                <ArrowUpTrayIcon />
              </span>
              <b>{reading ? "Вычисляем SHA-256…" : "Выбрать файл"}</b>
              <span>или перетащите его сюда</span>
            </button>
          ) : (
            <>
              <div className="selected">
                <DocumentTextIcon />
                <strong>{file.name}</strong>
                <button aria-label="Убрать файл" disabled={busy} onClick={() => choose()}>
                  <XMarkIcon />
                </button>
              </div>
              <div className="label">SHA-256</div>
              <code>{file.hash}</code>
            </>
          )}
          <div className="note">
            <LockClosedIcon />
            Файл остаётся на вашем устройстве.
          </div>
          {!verify && file && !tx && !found && (
            <>
              <button className="submit" disabled={waiting || !address || chainId !== 31337} onClick={register}>
                {isPending ? "Подтвердите в MetaMask…" : isMining ? "Ожидаем подтверждение…" : "Зарегистрировать"}
              </button>
              {!address ? (
                <p>Подключите MetaMask для записи.</p>
              ) : (
                chainId !== 31337 && <p>Выберите сеть Hardhat в кошельке.</p>
              )}
            </>
          )}
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          {tx && (
            <div role="status">
              <div className="label">Хеш подтверждённой транзакции</div>
              <code>{tx}</code>
            </div>
          )}
        </section>
        <section aria-live="polite" className="receipt">
          <h2>{verify ? "Результат проверки" : "Запись в реестре"}</h2>
          {!file || !entry || offline ? (
            <div className="empty">
              <MagnifyingGlassIcon />
              <strong>{offline ? "Нет связи с реестром" : file ? "Ищем хеш…" : "Файл не выбран"}</strong>
              <p>
                {verify ? "Для проверки не нужен кошелёк." : "Перед записью проверим, зарегистрирован ли этот хеш."}
              </p>
            </div>
          ) : found ? (
            <>
              <div className="status">
                <CheckBadgeIcon />
                {verify ? "Совпадение найдено" : tx ? "Документ зарегистрирован" : "Хеш уже зарегистрирован"}
              </div>
              <div className="label">Номер записи</div>
              <strong>№ {entry.number.toString()}</strong>
              <div className="label">Время регистрации (UTC)</div>
              <strong>
                {new Date(Number(entry.registeredAt) * 1000).toLocaleString("ru-RU", { timeZone: "UTC" })}
              </strong>
              <div className="label">Адрес отправителя</div>
              <code>{entry.registrant}</code>
            </>
          ) : (
            <div className="empty">
              <DocumentTextIcon />
              <strong>{tx ? "Обновляем реестр…" : verify ? "Совпадений нет" : "Можно зарегистрировать"}</strong>
              <p>{tx ? "Транзакция подтверждена." : "В этой сети нет записи с таким хешем."}</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
