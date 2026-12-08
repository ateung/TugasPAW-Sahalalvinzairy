import styles from "./kartu.module.css";

export default function KartuMatkul({ kode, nama, sks }) {
  return (
    <article className={styles.kartu}>
      <div>
        <h3>{nama}</h3>
        <p>{kode}</p>
      </div>
      <span className={styles.sks}>{sks} SKS</span>
    </article>
  );
}
