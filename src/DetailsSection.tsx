import { useId } from 'react'
import './details.css'
import { Words } from './ScrollMotion'

const specifications = [
  ['Диаметр', '38 мм'],
  ['Механизм', 'Автоматический'],
  ['Корпус', 'Сталь'],
  ['Задняя крышка', 'Прозрачная'],
  ['Цвета циферблата', 'Глубокий синий, тёплое серебро, мягкий графит'],
]

export default function DetailsSection() {
  const headingId = useId()

  return (
    <section className="takt-details" aria-labelledby={headingId}>
      <div className="takt-details__layout">
        <figure className="takt-details__figure" data-reveal="rise">
          <svg className="takt-details__drawing" viewBox="0 0 480 480" fill="none" aria-hidden="true" focusable="false">
            <path className="takt-details__construction" d="M240 4v472M28 240h424" />
            <path className="takt-details__case" d="M174 94V32h132v62M174 386v62h132v-62" />
            <path className="takt-details__construction" d="M186 32v55M294 32v55M186 393v55M294 393v55" />
            <rect className="takt-details__case" x="400" y="224" width="19" height="32" rx="3" />
            <path className="takt-details__construction" d="M406 229v22M412 229v22" />
            <circle className="takt-details__case" cx="240" cy="240" r="160" />
            <circle className="takt-details__construction" cx="240" cy="240" r="150" />
            <circle className="takt-details__rim" cx="240" cy="240" r="141" />
            {Array.from({ length: 60 }, (_, index) => (
              <path
                key={index}
                className={index % 5 === 0 ? 'takt-details__hour' : 'takt-details__minute'}
                d={index % 5 === 0 ? 'M240 107v16' : 'M240 109v6'}
                transform={'rotate(' + index * 6 + ' 240 240)'}
              />
            ))}
            <path className="takt-details__hand" d="M240 240l-62-50M240 240l81-68" />
            <path className="takt-details__second" d="M251 204l-43 144" />
            <circle className="takt-details__pin" cx="240" cy="240" r="5" />
            <path className="takt-details__dimension" d="M80 267v176M400 267v176M80 432h320M80 426v12M400 426v12" />
          </svg>
          <figcaption className="takt-details__figure-caption">
            <span className="takt-details__figure-label">Диаметр корпуса<br />Вид спереди · схема</span>
            <span className="takt-details__measurement">38 <span className="takt-details__unit">мм</span></span>
          </figcaption>
        </figure>

        <div className="takt-details__content">
          <h2 className="takt-details__heading" id={headingId} data-reveal="words"><Words text="Всё на"/><br /><em className="takt-details__emphasis"><Words text="своём месте."/></em></h2>
          <p className="takt-details__intro">Круглый стальной корпус, ясный циферблат и механика, которую не хочется прятать. Form 01 — идея часов, в которых каждая деталь продолжает общую форму.</p>
          <table className="takt-details__table">
            <caption className="takt-details__table-caption">Form 01 в деталях</caption>
            <tbody>
              {specifications.map(([label, value]) => (
                <tr className="takt-details__row" key={label}>
                  <th className="takt-details__term" scope="row">{label}</th>
                  <td className="takt-details__value">{value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="takt-details__note">Характеристики иллюстративные и описывают авторский концепт. Схема показывает пропорции модели и не является техническим чертежом.</p>
        </div>
      </div>
    </section>
  )
}
