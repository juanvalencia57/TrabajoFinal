<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Editar Vacuna</title>
  <link rel="stylesheet" href="assets/css/site.css"/>
</head>
<body>
  <header><h1>Editar Vacuna</h1></header>
  <div class="container">
    <a class="btn secondary" href="vaccines?action=list&petId=${vaccine.petId}">&larr; Volver</a>
    <form method="post" action="vaccines">
      <input type="hidden" name="action" value="update"/>
      <input type="hidden" name="id" value="${vaccine.id}"/>
      <input type="hidden" name="petId" value="${vaccine.petId}"/>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1em;">
        <div><label>Nombre</label><input name="nombre" value="${vaccine.nombre}" required/></div>
        <div><label>Fecha aplicada</label><input type="date" name="fechaAplicada" value="${vaccine.fechaAplicada}"/></div>
        <div><label>Próxima fecha</label><input type="date" name="proximaFecha" value="${vaccine.proximaFecha}"/></div>
        <div><label>Veterinario</label><input name="veterinario" value="${vaccine.veterinario}"/></div>
        <div class="full"><label>Observaciones</label><textarea name="observaciones" rows="3">${vaccine.observaciones}</textarea></div>
      </div>
      <div style="margin-top:1em"><button class="btn" type="submit">Guardar cambios</button></div>
    </form>
  </div>
</body>
</html>