import styles from './CotizacionPDF.module.css'
import { BiSolidFilePdf } from 'react-icons/bi'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import QRCode from 'qrcode'
import { formatCurrency, formatDateIncDet, getValueOrDefault } from '@/helpers'
import { formatPrice, formatQuantity, formatTipo, formatTotal } from '@/helpers/formatPrice'
import { useState } from 'react'
import { Loading } from '@/components/Layouts'

const openDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('CotizacionesDB', 1)

    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings')
      }
    };

    request.onsuccess = (e) => resolve(e.target.result)
    request.onerror = (e) => reject(e.target.error)
  })
};

const getToggleIVA = async () => {
  const db = await openDB()
  const transaction = db.transaction('settings', 'readonly')
  const store = transaction.objectStore('settings')

  return new Promise((resolve, reject) => {
    const request = store.get('toggleIVA')
    request.onsuccess = (e) => resolve(e.target.result?.toggleIVA || false) 
    request.onerror = (e) => reject(e.target.error)
  })
}

export function CotizacionPDF(props) {

  const { cotizacionData, conceptos, ivaValue } = props
  
  const [isLoading, setIsLoading] = useState(false)

  const generarPDF = async () => {

    setIsLoading(true)

    if (!cotizacionData) return

    const toggleIVA = await getToggleIVA()

    const doc = new jsPDF(
      {
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
      }
    )

    const logoImg = 'img/logo1.png'
    const logoWidth = 34
    const logoHeight = 26
    const marginRightLogo = 12

    const pageWidth = doc.internal.pageSize.getWidth()

    const xPosition = pageWidth - logoWidth - marginRightLogo

    doc.addImage(logoImg, 'PNG', xPosition, 12, logoWidth, logoHeight)

    doc.setFont('helvetica')

    const marginleft = 12
    const marginRight = 12
    const font1 = 12
    const font2 = 10
    const font3 = 9

    function capitalize(str = '') {
  return str
    .toLowerCase()
    .replace(/\p{L}+/gu, word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    );
}

      doc.setFontSize(`${font2}`)
      doc.setTextColor(0, 0, 0)
      doc.text('GUPLABS | SOLUCIONES TECNOLÓGICAS', marginleft, 23)
      doc.setFontSize(`${font3}`)
      doc.setTextColor(120, 120, 120)
      doc.text('Desarrollo de software a la medida, diseño de tarjetas', marginleft, 27)
      doc.text('electrónicas, automatización e integración de soluciones IoT', marginleft, 31)  
      doc.text('para equipos eléctricos y electromecánicos.', marginleft, 35)  

    doc.setFontSize(`${font2}`)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(0, 0, 0)
    doc.text('Cliente', marginleft, 54)
    doc.setFontSize(`${font2}`)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(120, 120, 120)
    doc.text(`${capitalize(getValueOrDefault(cotizacionData.cliente_nombre))}`, marginleft, 58)
    doc.setFontSize(`${font2}`)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(0, 0, 0)
    doc.text('Atención a', marginleft, 64)
    doc.setFontSize(`${font2}`)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(120, 120, 120)
    doc.text(`${capitalize(getValueOrDefault(cotizacionData.cliente_contacto))}`, marginleft, 68)

    doc.setFontSize(`${font1}`)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(0, 0, 0)
    doc.text('COTIZACIÓN', doc.internal.pageSize.width - marginRight - doc.getTextWidth('COTIZACIÓN'), 44)
    doc.setFontSize(`${font2}`)
    doc.setTextColor(0, 0, 0)
    doc.text('Folio', doc.internal.pageSize.width - marginRight - doc.getTextWidth('Folio'), 50)
    doc.setFontSize(`${font2}`)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(120, 120, 120)
    doc.text(`${cotizacionData.folio}`, doc.internal.pageSize.width - marginRight - doc.getTextWidth(`${cotizacionData.folio}`), 54)

    doc.setFontSize(`${font2}`)
    doc.setFont("helvetica", "bold")
    doc.setTextColor(0, 0, 0)
    doc.text('Fecha', doc.internal.pageSize.width - marginRight - doc.getTextWidth('Fecha'), 60)
    doc.setFontSize(`${font2}`)
    doc.setFont("helvetica", "normal")
    doc.setTextColor(120, 120, 120)
    doc.text(
      `${formatDateIncDet(cotizacionData.createdAt)}`,
      doc.internal.pageSize.width - 12 - doc.getTextWidth(`${formatDateIncDet(cotizacionData.createdAt)}`),
      64
    )

    autoTable(doc, {
      startY: 75,
      head: [
        [
          { content: 'Tipo', styles: { halign: 'center' } },
          { content: 'Concepto', styles: { halign: 'left' } },
          { content: 'Precio', styles: { halign: 'right' } },
          { content: 'Qty', styles: { halign: 'center' } },
          { content: 'Total', styles: { halign: 'right' } },
        ]
      ],
      styles: {
        cellPadding: 1.5,
        cellWidth: 'auto',
      },
      body: conceptos.map(concepto => {
        return [
          { content: `${formatTipo(concepto.tipo)}`, styles: { halign: 'center' } },
          { content: `${concepto.concepto}`, styles: { halign: 'left' } },
          concepto.tipo !== '.' 
            ? { content: `${formatPrice(concepto.precio)}`, styles: { halign: 'right' } }
            : { content: '', styles: { halign: 'right' } },
          concepto.tipo !== '.' 
            ? { content: `${formatQuantity(concepto.cantidad)}`, styles: { halign: 'center' } }
            : { content: '', styles: { halign: 'center' } },
          concepto.tipo !== '.' 
            ? { content: `${formatTotal(concepto.precio, concepto.cantidad)}`, styles: { halign: 'right' } }
            : { content: '', styles: { halign: 'right' } },
        ]
      }),      
      headStyles: {
        fillColor: [255, 255, 255],
        fontSize: `${font3}`,
        fontStyle: 'bold',
        textColor: [0, 0, 0],
        lineWidth: { bottom: 0.5 },
        lineColor: [80, 100, 255]
      },
      bodyStyles: { fontSize: `${font3}` },
      columnStyles: {
        0: { cellWidth: 20 },
        1: { cellWidth: 98 },
        2: { cellWidth: 25 },
        3: { cellWidth: 18 },
        4: { cellWidth: 25 },

        cellPadding: 1.5,
        valign: 'middle'
      },

      margin: { top: 0, left: marginleft, bottom: 0, right: marginRight },

    })

    const calcularTotales = () => {
      const subtotal = conceptos.reduce((acc, curr) => acc + curr.cantidad * curr.precio, 0)
      const iva = subtotal * (ivaValue / 100)
      const total = toggleIVA ? subtotal + iva : subtotal
      return { subtotal, iva, total }
    }
    
    const { subtotal, iva, total } = calcularTotales()

    const top = 235
    const boxWidth = 130
    const boxHeight = 30

    doc.setDrawColor(255, 255, 255)
    doc.rect(marginRight, top, boxWidth, boxHeight)

    doc.setFontSize(`${font3}`)
    doc.setTextColor(0, 0, 0)
    doc.text('Nota:', marginRight, top - 1)

    doc.setFontSize(`${font3}`)
    doc.setTextColor(80, 80, 80)
    const content = cotizacionData.nota === undefined || cotizacionData.nota === null ? (
      ''
    ) : (
      `${cotizacionData.nota}`
    )


    const textX = marginRight
    const textY = top + 4
    const txtWidth = boxWidth - 4

    doc.text(content, textX, textY, { maxWidth: txtWidth })

    const verticalData = [
      ...toggleIVA ? [
        ['Subtotal:', `${formatCurrency(subtotal)}`],
        [`${(ivaValue)}% IVA:`, `${formatCurrency(iva)}`],
      ] : [],
      ['Total:', `${formatCurrency(total)}`]
    ];

    const pWidth = doc.internal.pageSize.getWidth()
    const mRight = 12
    const tableWidth = 44
    const marginLeft = pWidth - mRight - tableWidth

    autoTable(doc, {
      startY: 230,
      margin: { left: marginLeft, bottom: 0, right: marginRight },
      body: verticalData,
      styles: {
        cellPadding: 1,
        valign: 'middle',
        fontSize: `${font2}`,
      },
      columnStyles: {
        0: { cellWidth: 20, fontStyle: 'bold', halign: 'right' },
        1: { cellWidth: 24, halign: 'right' }
      }
    })


    doc.setFontSize(`${font3}`)
        doc.setTextColor(0, 0, 0)
        doc.text('• Precio en pesos.', 50, 260)
        doc.text('• Servicio sujeto a pago mensual conforme al plan contratado.', 50, 265)
        doc.text('• Los precios indicados incluyen IVA cuando este se desglose expresamente.', 50, 270)
        doc.text('• Vigencia de la cotización: 15 días naturales a partir de su emisión.', 50, 275)
    
        const qrCodeText = 'https://www.guplabs.com'
        const qrCodeDataUrl = await QRCode.toDataURL(qrCodeText)
        doc.addImage(qrCodeDataUrl, 'PNG', 10, 252, 40, 40)

    doc.save(`cotizacion_${cotizacionData.folio}.pdf`)

    setIsLoading(false)

  }

  return (

    <div className={styles.iconPDF}>
      <div onClick={generarPDF}>
        {isLoading ? (
          <Loading 
            size={30}
            loading={3}
          />
        ) : (
          <BiSolidFilePdf />
        )}
      </div>
    </div>

  )
}
