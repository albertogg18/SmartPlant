import React, { useState, useMemo } from 'react'
import { SensorReading } from '../../model/sensorReading' 
import {
  TableContainer,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  TableSortLabel,
  TablePagination
} from '@mui/material'

import styles from './ReadingsTableStyle.module.css'

type Order = 'asc' | 'desc'
type OrderBy = 'timestamp' | 'temperature' | 'airHumidity' | 'soilMoisture' | 'luminosity' | 'wateringEvent' | 'wateringOrigin'

export const ReadingsTable = ({
  readings
}: {
  readings: SensorReading[]
}) => {
  const [order, setOrder] = useState<Order>('desc')
  const [orderBy, setOrderBy] = useState<OrderBy>('timestamp')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(20)

  const extractValueForSorting = (reading: SensorReading, property: OrderBy) => {
    switch (property) {
      case 'temperature': return reading.sensors.temperature
      case 'airHumidity': return reading.sensors.airHumidity
      case 'soilMoisture': return reading.sensors.soilMoisture
      case 'luminosity': return reading.sensors.luminosity
      case 'timestamp': return new Date(reading.timestamp).getTime()
      case 'wateringEvent': return reading.wateringEvent ? 1 : 0
      case 'wateringOrigin': return reading.wateringOrigin || ''
    }
  }

  const sortedReadings = useMemo(() => {
    const arrayCopy = [...readings]
    return arrayCopy.sort((a, b) => {
      const valueA = extractValueForSorting(a, orderBy)
      const valueB = extractValueForSorting(b, orderBy)
      
      if (valueB < valueA) return order === 'asc' ? 1 : -1
      if (valueB > valueA) return order === 'asc' ? -1 : 1
      return 0
    })
  }, [readings, order, orderBy])

  const visibleRows = useMemo(() => {
    return sortedReadings.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
  }, [sortedReadings, page, rowsPerPage])

  const handleRequestSort = (property: OrderBy) => {
    const isAsc = orderBy === property && order === 'asc'
    setOrder(isAsc ? 'desc' : 'asc')
    setOrderBy(property)
  }

  const handleChangePage = (event: unknown, newPage: number) => setPage(newPage)

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const headers: { id: OrderBy, label: string }[] = [
    { id: 'timestamp', label: 'Fecha y hora' },
    { id: 'temperature', label: 'Temperatura (°C)' },
    { id: 'airHumidity', label: 'Hum. Aire (%)' },
    { id: 'soilMoisture', label: 'Hum. Suelo (%)' },
    { id: 'luminosity', label: 'Luz (lux)' },
    { id: 'wateringEvent', label: 'Evento de Riego' },
    { id: 'wateringOrigin', label: 'Origen' },
  ]

  return (
    <Paper elevation={0} className={styles['tabla-paper-root']}>
      <TableContainer className={styles['max-h-[600px]']}>
        <Table stickyHeader>
          <TableHead>
            <TableRow>
              {headers.map((headCell) => (
                <TableCell key={headCell.id} className={styles['tabla-header-cell']}>
                  <TableSortLabel
                    active={orderBy === headCell.id}
                    direction={orderBy === headCell.id ? order : 'asc'}
                    onClick={() => handleRequestSort(headCell.id)}
                  >
                    <strong className={styles['tabla-header-text']}>{headCell.label}</strong>
                  </TableSortLabel>
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleRows.map((reading) => (
              <TableRow key={reading._id || reading.id} className={styles['tabla-fila-body']}>
                <TableCell className={styles['tabla-celda-fecha']}>
                  {new Date(reading.timestamp).toLocaleString()}
                </TableCell>
                <TableCell className={styles['tabla-celda-dato']}>{reading.sensors.temperature}</TableCell>
                <TableCell className={styles['tabla-celda-dato']}>{reading.sensors.airHumidity}</TableCell>
                <TableCell className={styles['tabla-celda-dato']}>{reading.sensors.soilMoisture}</TableCell>
                <TableCell className={styles['tabla-celda-dato']}>{reading.sensors.luminosity}</TableCell>
                <TableCell>
                  <span className={`${styles['badge-base']} ${reading.wateringEvent ? styles['badge-regado'] : styles['badge-no-regado']}`}>
                    {reading.wateringEvent ? 'Regado' : 'No regado'}
                  </span>
                </TableCell>
                <TableCell>
                  <span className={styles['origen-tag']}>
                    {reading.wateringOrigin || '-'}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      
      <TablePagination
        rowsPerPageOptions={[10, 20, 50]}
        component="div"
        count={readings.length}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        labelRowsPerPage="Filas por página:"
        className="paginacion-root"
      />
    </Paper>
  )
}