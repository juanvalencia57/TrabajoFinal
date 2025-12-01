<%@page contentType="text/html" pageEncoding="UTF-8"%>
<%@ taglib uri="http://java.sun.com/jsp/jstl/core" prefix="c" %>
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8"/>
  <title>Vacunas</title>
  <link rel="stylesheet" href="assets/css/site.css"/>
</head>
<body>
  <header><h1>Vacunas de Mascota</h1></header>
  <div class="container">
    <a class="btn secondary" href="pets?action=edit&id=${petId}">&larr; Volver a mascota</a>
    <h2>Listado</h2>
    <table style="width:100%;border-collapse:collapse;margin-top:1em;">
      <thead>
        <tr>
          <th>ID</th><th>Nombre</th><th>Fecha aplicada</th><th>Próxima fecha</th><th>Veterinario</th><th>Observaciones</th><th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        <c:forEach var="v" items="${vaccines}">
          <tr>
            <td>${v.id}</td>
            <td>${v.nombre}</td>
            <td>${v.fechaAplicada}</td>
            <td>${v.proximaFecha}</td>
            <td>${v.veterinario}</td>
            <td>${v.observaciones}</td>
            <td>
              <a class="btn" href="vaccines?action=edit&id=${v.id}&petId=${petId}">Editar</a>
              <a class="btn secondary" href="vaccines?action=delete&id=${v.id}&petId=${petId}" onclick="return confirm('¿Eliminar vacuna?')">Eliminar</a>
            </td>
          </tr>
        </c:forEach>
        <c:if test="${empty vaccines}"><tr><td colspan="7">Sin registros</td></tr></c:if>
      </tbody>
    </table>

    <h2>Nueva vacuna</h2>
    <form method="post" action="vaccines">
      <input type="hidden" name="action" value="create"/>
      <input type="hidden" name="petId" value="${petId}"/>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1em;">
        <div><label>Nombre</label><input name="nombre" required/></div>
        <div><label>Fecha aplicada</label><input type="date" name="fechaAplicada"/></div>
        <div><label>Próxima fecha</label><input type="date" name="proximaFecha"/></div>
        <div><label>Veterinario</label><input name="veterinario"/></div>
        <div class="full"><label>Observaciones</label><textarea name="observaciones" rows="3"></textarea></div>
      </div>
      <div style="margin-top:1em"><button class="btn" type="submit">Guardar vacuna</button></div>
    </form>
  </div>
</body>
</html>